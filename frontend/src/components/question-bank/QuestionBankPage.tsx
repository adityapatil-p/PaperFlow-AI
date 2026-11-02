import { useMemo, useState, useEffect, useCallback } from "react"
import { motion, type Variants } from "framer-motion"
import { TriangleAlert } from "lucide-react"

import {
  EMPTY_FILTERS,
  EMPTY_SOURCE_FILTERS,
  exportQuestionsCsv,
  getSourceFilteredQuestions,
  type Question,
  type QuestionFiltersState,
  type SourceFiltersState,
} from "@/lib/question-bank"
import { apiGetQuestions, apiBulkApproveVerify, type ApiQuestion } from "@/lib/api"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useWorkspace } from "@/contexts/WorkspaceContext"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { PaperSourceFilter } from "@/components/question-bank/PaperSourceFilter"
import { QuestionAnalytics } from "@/components/question-bank/QuestionAnalytics"
import { QuestionBankHero } from "@/components/question-bank/QuestionBankHero"
import { QuestionDetails } from "@/components/question-bank/QuestionDetails"
import { QuestionFilters } from "@/components/question-bank/QuestionFilters"
import { QuestionImport } from "@/components/question-bank/QuestionImport"
import { QuestionList } from "@/components/question-bank/QuestionList"
import { QuestionModal } from "@/components/question-bank/QuestionModal"
import { QuestionToolbar } from "@/components/question-bank/QuestionToolbar"
import { PreviousPapersSearch } from "@/components/question-bank/PreviousPapersSearch"

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function apiQuestionToQuestion(question: ApiQuestion): Question {
  return {
    id: question._id,
    text: question.questionText,
    modelAnswer: "",
    subject: question.subjectId,
    subjectId: question.subjectId,
    unit: question.unit ?? "",
    bloomLevel: question.bloomLevel && question.bloomLevel !== "Unclassified" ? question.bloomLevel.toLowerCase() as Question["bloomLevel"] : "understand",
    difficulty: "medium",
    marks: Number(question.marks ?? 0),
    type: question.questionType ? question.questionType.toLowerCase().replace(/\s+/g, "-") as Question["type"] : "short-answer",
    status: question.reviewStatus === "Approved" || question.reviewStatus === "Reviewed" ? "ready" : question.reviewStatus === "Rejected" ? "archived" : "draft",
    verificationStatus: question.reviewStatus === "Approved" || question.reviewStatus === "Reviewed" ? "verified" : question.reviewStatus === "Rejected" ? "needs-review" : "pending",
    co: question.courseOutcome ?? "Unmapped",
    keywords: [],
    source: question.sourceInstitution ?? "Source paper",
    sourcePaperId: question.sourcePaperId ?? undefined,
    sourceInstitution: question.sourceInstitution ?? undefined,
    sourceExamType: question.sourceExamType as any,
    sourceSession: question.sourceSession as any,
    sourceYear: question.sourceYear ?? undefined,
    topic: question.topic ?? undefined,
    extractionStatus: question.extractionStatus === "Verified" ? "verified" : question.extractionStatus === "Extracted" ? "pending" : "unavailable",
    sourcePage: question.sourcePage ? Number(question.sourcePage) : undefined,
    questionNumber: question.questionNumber ?? undefined,
    createdAt: question.createdAt ?? new Date().toISOString(),
    updatedAt: question.updatedAt ?? new Date().toISOString(),
    usageCount: 0,
    teacherNotes: "",
    usageHistory: [],
    recentEdits: [],
  }
}

export function QuestionBankPage() {
  const isMobile = useMediaQuery("(max-width: 767px)")
  const { selectedSubjectId } = useWorkspace()

  const [questions, setQuestions] = useState<Question[]>([])
  const [filters, setFilters] = useState<QuestionFiltersState>(EMPTY_FILTERS)
  const [sourceFilters, setSourceFilters] = useState<SourceFiltersState>(EMPTY_SOURCE_FILTERS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Question | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [papersOpen, setPapersOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<Question | null>(null)

  // Sync subject filter with selected subject
  useEffect(() => {
    if (selectedSubjectId) {
      setFilters((prev) => ({ ...prev, subject: selectedSubjectId }))
    } else {
      setFilters((prev) => ({ ...prev, subject: "" }))
    }
  }, [selectedSubjectId])

  useEffect(() => {
    let active = true

    async function loadQuestions() {
      if (!selectedSubjectId) {
        setQuestions([])
        return
      }

      try {
        const response = await apiGetQuestions({ subjectId: selectedSubjectId, limit: 100 })
        if (!active) return
        setQuestions(response.questions.map(apiQuestionToQuestion))
      } catch {
        if (active) {
          setQuestions([])
        }
      }
    }

    loadQuestions()
    return () => {
      active = false
    }
  }, [selectedSubjectId])

  const filtered = useMemo(
    () => getSourceFilteredQuestions(questions, sourceFilters, filters),
    [questions, sourceFilters, filters],
  )
  const selected = useMemo(
    () => questions.find((question) => question.id === selectedId) ?? null,
    [questions, selectedId],
  )
  const isSourceFiltering = Object.values(sourceFilters).some(Boolean)
  const isFiltering = Object.values(filters).some(Boolean) || isSourceFiltering

  const selectedQuestions = useMemo(
    () => questions.filter((q) => selectedIds.has(q.id)),
    [questions, selectedIds],
  )
  const selectedMarks = useMemo(
    () => selectedQuestions.reduce((sum, q) => sum + q.marks, 0),
    [selectedQuestions],
  )

  const emptyVariant: "all" | "search" | "filters" =
    questions.length === 0 ? "all" : filters.search ? "search" : isFiltering ? "filters" : "all"

  const emptyAction =
    emptyVariant === "all"
      ? handleAdd
      : emptyVariant === "search"
        ? () => setFilters((current) => ({ ...current, search: "" }))
        : () => {
            setFilters(EMPTY_FILTERS)
            setSourceFilters(EMPTY_SOURCE_FILTERS)
          }

  // Count questions pending extraction review
  const pendingExtractionsCount = useMemo(() => {
    return questions.filter(
      (q) => q.extractionStatus === "pending" || q.verificationStatus === "pending"
    ).length
  }, [questions])

  const handleReviewExtractions = useCallback(() => {
    // Navigate to previous papers page to review extractions
    // In a full implementation, this would go to a dedicated extraction review page
    window.location.href = "/workspace/previous-papers"
  }, [])

  function handleAdd() {
    setEditing(null)
    setModalOpen(true)
  }

  function handleEdit(question: Question) {
    setEditing(question)
    setModalOpen(true)
  }

  function handleSave(question: Question) {
    setQuestions((current) =>
      current.some((entry) => entry.id === question.id)
        ? current.map((entry) => (entry.id === question.id ? question : entry))
        : [question, ...current],
    )
    setSelectedId(question.id)
  }

  function handleDuplicate(question: Question) {
    const date = today()
    const copy: Question = {
      ...question,
      id: crypto.randomUUID(),
      status: "draft",
      createdAt: date,
      updatedAt: date,
      usageCount: 0,
      usageHistory: [],
      recentEdits: [{ id: crypto.randomUUID(), action: "Duplicated from question", date }],
    }
    setQuestions((current) => [copy, ...current])
  }

  function handleArchive(question: Question) {
    const date = today()
    const archiving = question.status !== "archived"
    setQuestions((current) =>
      current.map((entry) =>
        entry.id === question.id
          ? {
              ...entry,
              status: archiving ? "archived" : "ready",
              updatedAt: date,
              recentEdits: [
                {
                  id: crypto.randomUUID(),
                  action: archiving ? "Question archived" : "Question restored",
                  date,
                },
                ...entry.recentEdits,
              ].slice(0, 5),
            }
          : entry,
      ),
    )
  }

  function handleDelete(question: Question) {
    setConfirmDelete(question)
  }

  function handleConfirmDelete() {
    if (!confirmDelete) return
    setQuestions((current) => current.filter((entry) => entry.id !== confirmDelete.id))
    setSelectedId((current) => (current === confirmDelete.id ? null : current))
    setSelectedIds((current) => {
      const next = new Set(current)
      next.delete(confirmDelete.id)
      return next
    })
    setConfirmDelete(null)
  }

  function handleImport(imported: Question[]) {
    setQuestions((current) => [...imported, ...current])
  }

  function handleExport() {
    exportQuestionsCsv(filtered)
  }

  function handleToggleSelect(questionId: string) {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(questionId)) {
        next.delete(questionId)
      } else {
        next.add(questionId)
      }
      return next
    })
  }

  function handleClearSelection() {
    setSelectedIds(new Set())
  }

  async function handleBulkApproveVerify() {
    if (!selectedSubjectId) return
    try {
      await apiBulkApproveVerify(selectedSubjectId)
      // reload questions
      const response = await apiGetQuestions({ subjectId: selectedSubjectId, limit: 100 })
      setQuestions(response.questions.map(apiQuestionToQuestion))
    } catch (err) {
      console.error("Bulk approve/verify failed", err)
    }
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-[1120px] space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9"
    >
      <motion.div variants={item}>
        <QuestionBankHero
          totalQuestions={questions.length}
          readyQuestions={questions.filter((question) => question.status === "ready").length}
        />
      </motion.div>

      <motion.div variants={item}>
        <QuestionToolbar
          onAdd={handleAdd}
          onImport={() => setImportOpen(true)}
          onExport={handleExport}
          onSearchPapers={() => setPapersOpen(true)}
          onReviewExtractions={handleReviewExtractions}
          canExport={filtered.length > 0}
          selectedCount={selectedIds.size}
          selectedMarks={selectedMarks}
          onClearSelection={handleClearSelection}
          selectedSubjectId={selectedSubjectId}
          onBulkApproveVerify={handleBulkApproveVerify}
          pendingExtractionsCount={pendingExtractionsCount}
        />
      </motion.div>

      <motion.div variants={item}>
        <PaperSourceFilter
          questions={questions}
          sourceFilters={sourceFilters}
          onSourceFilterChange={setSourceFilters}
          isFiltering={isSourceFiltering}
        />
      </motion.div>

      <motion.div variants={item}>
        <QuestionFilters
          filters={filters}
          onChange={setFilters}
          resultCount={filtered.length}
          totalCount={questions.length}
          isFiltering={isFiltering}
        />
      </motion.div>

      <motion.div
        variants={item}
        className="grid items-start gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]"
      >
        {!isMobile || !selected ? (
          <div className="min-w-0">
            <QuestionList
              questions={filtered}
              selectedId={selectedId}
              selectedIds={selectedIds}
              emptyVariant={emptyVariant}
              onEmptyAction={emptyAction}
              onSelect={setSelectedId}
              onToggleSelect={handleToggleSelect}
              onEdit={handleEdit}
              onDuplicate={handleDuplicate}
              onArchive={handleArchive}
              onDelete={handleDelete}
              onAdd={handleAdd}
            />
          </div>
        ) : null}

        {!isMobile || selected ? (
          <QuestionDetails
            question={selected}
            onClose={isMobile && selected ? () => setSelectedId(null) : undefined}
            onUpdate={() => {
              // Reload questions after update
              if (selectedSubjectId) {
                apiGetQuestions({ subjectId: selectedSubjectId, limit: 100 })
                  .then((response) => {
                    setQuestions(response.questions.map(apiQuestionToQuestion))
                  })
                  .catch(() => {})
              }
            }}
            className={isMobile ? undefined : "md:sticky md:top-6"}
          />
        ) : null}
      </motion.div>

      <motion.div variants={item}>
        <QuestionAnalytics questions={questions} />
      </motion.div>

      <QuestionModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initial={editing}
        onSave={handleSave}
      />

      <QuestionImport
        open={importOpen}
        onOpenChange={setImportOpen}
        onImport={handleImport}
      />

      <PreviousPapersSearch
        open={papersOpen}
        onOpenChange={setPapersOpen}
        onImport={handleImport}
      />

      <Modal
        open={confirmDelete !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmDelete(null)
        }}
        title="Delete Question"
        description="This will permanently remove the question from your repository."
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleConfirmDelete}>
              Delete Question
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/[0.04] px-4 py-3.5">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">
              “{confirmDelete ? confirmDelete.text : ""}”
            </span>
            ? This action cannot be undone.
          </p>
        </div>
      </Modal>
    </motion.div>
  )
}
