import { useMemo, useState, useEffect, useCallback } from "react"
import { motion, type Variants } from "framer-motion"
import { TriangleAlert } from "lucide-react"

import {
  EMPTY_FILTERS,
  EMPTY_SOURCE_FILTERS,
  apiQuestionToQuestion,
  exportQuestionsCsv,
  getSourceFilteredQuestions,
  questionToApiInput,
  type Question,
  type QuestionFiltersState,
  type SourceFiltersState,
} from "@/lib/question-bank"
import {
  apiCreateQuestion,
  apiGetQuestions,
  apiUpdateQuestion,
  apiBulkApproveVerify,
} from "@/lib/api"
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
import { getCOOptions, SUBJECT_OPTIONS, subjectLabel } from "@/lib/question-bank"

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

export function QuestionBankPage() {
  const isMobile = useMediaQuery("(max-width: 767px)")
  const { selectedSubjectId, activeSubject } = useWorkspace()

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
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveNotice, setSaveNotice] = useState<string | null>(null)

  const subjectOptions = useMemo(
    () =>
      selectedSubjectId
        ? [{ value: selectedSubjectId, label: activeSubject?.name ?? subjectLabel(selectedSubjectId) }]
        : SUBJECT_OPTIONS,
    [activeSubject?.name, selectedSubjectId],
  )

  const subjectCourseOutcomes = useMemo(
    () => (activeSubject ? getCOOptions(selectedSubjectId) : undefined),
    [activeSubject, selectedSubjectId],
  )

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
        setLoadError(null)
        return
      }

      setLoadError(null)
      try {
        const response = await apiGetQuestions({ subjectId: selectedSubjectId, limit: 100 })
        if (!active) return
        setQuestions(response.questions.map(apiQuestionToQuestion))
      } catch (error) {
        if (active) {
          setQuestions([])
          setLoadError(error instanceof Error ? error.message : "Failed to load questions")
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

  async function handleSave(question: Question): Promise<Question> {
    const subjectId = selectedSubjectId || question.subjectId || question.subject
    if (!subjectId) {
      throw new Error("Select a subject before saving a question")
    }

    const input = questionToApiInput(question, subjectId)
    const response = editing
      ? await apiUpdateQuestion(editing.id, input)
      : await apiCreateQuestion(input)
    const savedQuestion = apiQuestionToQuestion(response.question)

    setQuestions((current) =>
      current.some((entry) => entry.id === savedQuestion.id)
        ? current.map((entry) => (entry.id === savedQuestion.id ? savedQuestion : entry))
        : [savedQuestion, ...current],
    )
    setSelectedId(savedQuestion.id)
    setSaveNotice(editing ? "Question updated successfully." : "Question saved successfully.")
    return savedQuestion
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

      {saveNotice ? (
        <div role="status" className="rounded-lg border border-success/30 bg-success/[0.06] px-3 py-2.5 text-[13px] text-success">
          {saveNotice}
        </div>
      ) : null}
      {loadError ? (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/[0.06] px-3 py-2.5 text-[13px] text-destructive">
          Failed to load questions: {loadError}
        </div>
      ) : null}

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
          subjectOptions={subjectOptions}
          activeSubjectId={selectedSubjectId}
          activeSubjectUnits={activeSubject?.units}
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
        defaultSubjectId={selectedSubjectId}
        subjectOptions={subjectOptions}
        subjectUnits={activeSubject?.units}
        subjectCourseOutcomes={subjectCourseOutcomes}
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
