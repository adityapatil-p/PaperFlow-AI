import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, type Variants } from "framer-motion"
import { BLOOM_LEVEL_OPTIONS, type BloomLevel } from "@/lib/question-bank"
import {
  type BloomMapping,
  suggestBloomLevel,
  confidenceFor,
  getDetectedVerbs,
  buildMappingReason,
} from "@/lib/bloom-mapping"
import { useMediaQuery } from "@/hooks/use-media-query"
import { BloomDistribution } from "@/components/bloom-mapping/BloomDistribution"
import { BloomFooterActions } from "@/components/bloom-mapping/BloomFooterActions"
import { BloomLevelModal } from "@/components/bloom-mapping/BloomLevelModal"
import { BloomMappingHero } from "@/components/bloom-mapping/BloomMappingHero"
import { BloomMappingTable } from "@/components/bloom-mapping/BloomMappingTable"
import { BloomPreviewPanel } from "@/components/bloom-mapping/BloomPreviewPanel"
import { BloomProgressCards } from "@/components/bloom-mapping/BloomProgressCards"
import { useWorkspace } from "@/contexts/WorkspaceContext"
import { apiGetQuestions, type ApiQuestion } from "@/lib/api"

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

function apiQuestionToBloomMapping(question: ApiQuestion): BloomMapping {
  const suggested = suggestBloomLevel(question.questionText)
  const verbs = getDetectedVerbs(question.questionText)
  return {
    id: question._id,
    question: question.questionText,
    subject: question.subjectId,
    unit: question.unit ?? "",
    suggestedBloom: suggested,
    confidence: confidenceFor(question.questionText, suggested),
    status: question.reviewStatus === "Approved" ? "approved" : question.reviewStatus === "Rejected" ? "needs-review" : "pending",
    detectedVerbs: verbs,
    reason: buildMappingReason(suggested, verbs),
    learningOutcome: question.courseOutcome ?? "Unmapped",
    teacherNotes: "",
  }
}

export function BloomMappingPage() {
  const isMobile = useMediaQuery("(max-width: 767px)")
  const navigate = useNavigate()
  const { selectedSubjectId } = useWorkspace()

  const [mappings, setMappings] = useState<BloomMapping[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editId, setEditId] = useState<string | null>(null)
  const [saveLabel, setSaveLabel] = useState("Save Mapping")
  const saveTimerRef = useRef<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!selectedSubjectId) {
      setMappings([])
      setLoading(false)
      return
    }
    setLoading(true)
    apiGetQuestions({ subjectId: selectedSubjectId, limit: 100 })
      .then((response) => {
        setMappings(response.questions.map(apiQuestionToBloomMapping))
        setLoading(false)
      })
      .catch(() => {
        setMappings([])
        setLoading(false)
      })
  }, [selectedSubjectId])

  const selected = useMemo(
    () => mappings.find((mapping) => mapping.id === selectedId) ?? null,
    [mappings, selectedId],
  )
  const editing = useMemo(
    () => mappings.find((mapping) => mapping.id === editId) ?? null,
    [mappings, editId],
  )

  const approvedCount = mappings.filter((mapping) => mapping.status === "approved").length
  const pendingReview = mappings.filter((mapping) => mapping.status !== "approved").length
  const coverageLevels = useMemo(() => {
    const levels = new Set<BloomLevel>(mappings.map((mapping) => mapping.suggestedBloom))
    return BLOOM_LEVEL_OPTIONS.map((option) => option.value as BloomLevel).filter((level) =>
      levels.has(level),
    )
  }, [mappings])
  const averageConfidence = mappings.length
    ? Math.round(mappings.reduce((sum, mapping) => sum + mapping.confidence, 0) / mappings.length)
    : 0

  function updateMapping(id: string, patch: Partial<BloomMapping>) {
    setMappings((current) =>
      current.map((mapping) => (mapping.id === id ? { ...mapping, ...patch } : mapping)),
    )
  }

  function handleApprove(id: string) {
    updateMapping(id, { status: "approved" })
  }

  function handleReject(id: string) {
    updateMapping(id, { status: "needs-review" })
  }

  function handleApproveAll() {
    setMappings((current) => current.map((mapping) => ({ ...mapping, status: "approved" })))
  }

  function handleSaveAll() {
    setSaveLabel("Saved ✓")
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
    saveTimerRef.current = window.setTimeout(() => setSaveLabel("Save Mapping"), 2000)
  }

  function handleSaveEdit(updated: BloomMapping) {
    setMappings((current) =>
      current.map((mapping) => (mapping.id === updated.id ? updated : mapping)),
    )
    setEditId(null)
    setSelectedId(updated.id)
  }

  function handleGenerateBlueprint() {
    navigate("/workspace/blueprint")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" aria-hidden="true" />
        <span className="ml-3 text-sm text-muted-foreground">Loading Bloom mappings...</span>
      </div>
    )
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
    >
      <motion.div variants={item}>
        <BloomMappingHero
          totalMappings={mappings.length}
          approvedMappings={approvedCount}
        />
      </motion.div>

      <motion.div variants={item}>
        <BloomProgressCards
          total={mappings.length}
          approved={approvedCount}
          pendingReview={pendingReview}
          coverageLevels={coverageLevels}
          averageConfidence={averageConfidence}
        />
      </motion.div>

      <motion.div
        variants={item}
        className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
      >
        <div className="min-w-0">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Mapping Review
              </h2>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Review and approve each suggested classification before blueprint generation.
              </p>
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">
              {mappings.length} questions
            </span>
          </div>
          <BloomMappingTable
            mappings={mappings}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onView={setSelectedId}
            onApprove={handleApprove}
            onEdit={setEditId}
            onReject={handleReject}
          />
        </div>

        {!isMobile || selected ? (
          <BloomPreviewPanel
            mapping={selected}
            onApprove={handleApprove}
            onReject={handleReject}
            onNotesChange={(id, notes) => updateMapping(id, { teacherNotes: notes })}
            key={selected?.id}
          />
        ) : null}
      </motion.div>

      <motion.div variants={item}>
        <BloomDistribution mappings={mappings} />
      </motion.div>

      <motion.div variants={item}>
        <BloomFooterActions
          approvedCount={approvedCount}
          total={mappings.length}
          saveLabel={saveLabel}
          onApproveAll={handleApproveAll}
          onSave={handleSaveAll}
          onGenerateBlueprint={handleGenerateBlueprint}
        />
      </motion.div>

      <BloomLevelModal
        open={editId !== null}
        onOpenChange={(open) => {
          if (!open) setEditId(null)
        }}
        mapping={editing}
        onSave={handleSaveEdit}
      />
    </motion.div>
  )
}
