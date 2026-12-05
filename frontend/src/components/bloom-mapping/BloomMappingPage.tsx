import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, type Variants } from "framer-motion"
import { Sparkles, RefreshCw, CheckCircle2, XCircle } from "lucide-react"
import { BLOOM_LEVEL_OPTIONS, type BloomLevel } from "@/lib/question-bank"
import {
  type BloomMapping,
  type AIReviewStatus,
  suggestBloomLevel,
  confidenceFor,
  getDetectedVerbs,
  buildMappingReason,
  aiReviewStatusLabel,
  AI_REVIEW_STATUS_TONE,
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
import { apiGetQuestions, apiBatchClassifyQuestions, apiReviewAISuggestion, type ApiQuestion } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { QuestionTag } from "@/components/question-bank/QuestionTag"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"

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
    aiSuggestedBloom: question.aiSuggestedBloom,
    aiBloomConfidence: question.aiBloomConfidence,
    aiBloomRationale: question.aiBloomRationale,
    aiSuggestedCO: question.aiSuggestedCO,
    aiCOConfidence: question.aiCOConfidence,
    aiCORationale: question.aiCORationale,
    aiReviewStatus: question.aiReviewStatus as AIReviewStatus | undefined,
    aiProcessedAt: question.aiProcessedAt,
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

  // AI Review state
  const [aiReviewOpen, setAiReviewOpen] = useState(false)
  const [aiReviewMapping, setAiReviewMapping] = useState<BloomMapping | null>(null)
  const [aiReviewLoading, setAiReviewLoading] = useState(false)
  const [aiReviewError, setAiReviewError] = useState<string | null>(null)

  // Batch classification state
  const [batchClassifyOpen, setBatchClassifyOpen] = useState(false)
  const [batchClassifyLoading, setBatchClassifyLoading] = useState(false)
  const [batchClassifyError, setBatchClassifyError] = useState<string | null>(null)
  const [batchClassifyProgress, setBatchClassifyProgress] = useState<{ processed: number; total: number } | null>(null)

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

  // AI Review functions
  function handleOpenAiReview(mapping: BloomMapping) {
    setAiReviewMapping(mapping)
    setAiReviewOpen(true)
    setAiReviewError(null)
  }

  async function handleAiReviewAction(
    action: "accept" | "reject"
  ) {
    if (!aiReviewMapping) return
    setAiReviewLoading(true)
    setAiReviewError(null)

    try {
      await apiReviewAISuggestion(aiReviewMapping.id, {
        bloomAction: action,
        coAction: action,
      })

      // Refresh mappings
      const response = await apiGetQuestions({ subjectId: selectedSubjectId!, limit: 100 })
      setMappings(response.questions.map(apiQuestionToBloomMapping))
      setAiReviewOpen(false)
      setAiReviewMapping(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to process AI review"
      setAiReviewError(message)
    } finally {
      setAiReviewLoading(false)
    }
  }

  // Batch classification functions
  function handleBatchClassifyOpen() {
    setBatchClassifyOpen(true)
    setBatchClassifyError(null)
    setBatchClassifyProgress(null)
  }

  async function handleBatchClassify() {
    if (!selectedSubjectId) return
    setBatchClassifyLoading(true)
    setBatchClassifyError(null)
    setBatchClassifyProgress({ processed: 0, total: 0 })

    try {
      // Simulate progress updates (since we can't stream from the API)
      const progressInterval = setInterval(() => {
        setBatchClassifyProgress((prev) => {
          if (!prev) return prev
          if (prev.processed < prev.total - 1) {
            return { ...prev, processed: prev.processed + 1 }
          }
          return prev
        })
      }, 500)

      const response = await apiBatchClassifyQuestions({
        subjectId: selectedSubjectId,
        filter: { unprocessedAI: true },
      })

      clearInterval(progressInterval)
      setBatchClassifyProgress({ processed: response.processed, total: response.totalMatched })

      // Refresh mappings
      const questionsResponse = await apiGetQuestions({ subjectId: selectedSubjectId, limit: 100 })
      setMappings(questionsResponse.questions.map(apiQuestionToBloomMapping))

      setBatchClassifyOpen(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Batch classification failed"
      setBatchClassifyError(message)
    } finally {
      setBatchClassifyLoading(false)
    }
  }

  // Custom value state for modify action
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" aria-hidden="true" />
        <span className="ml-3 text-sm text-muted-foreground">Loading Bloom mappings...</span>
      </div>
    )
  }

  const aiReviewPendingCount = mappings.filter(
    (m) => m.aiReviewStatus === "pending" && m.aiSuggestedBloom
  ).length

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

      {/* AI Review Toolbar */}
      <motion.div variants={item}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleBatchClassifyOpen}
              disabled={batchClassifyLoading || !selectedSubjectId}
              className="gap-2"
            >
              <Sparkles className="size-4" aria-hidden="true" />
              <RefreshCw className={`size-4 ${batchClassifyLoading ? "animate-spin" : ""}`} aria-hidden="true" />
              Batch AI Classification
            </Button>
            {aiReviewPendingCount > 0 && (
              <QuestionTag tone="primary" className="gap-1.5">
                <Sparkles className="size-3" aria-hidden="true" />
                {aiReviewPendingCount} AI suggestions pending
              </QuestionTag>
            )}
          </div>
          <div className="text-[11px] font-medium text-muted-foreground">
            {mappings.length} questions
          </div>
        </div>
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
            onAiReview={handleOpenAiReview}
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

      {/* Batch Classification Modal */}
      <Modal
        open={batchClassifyOpen}
        onOpenChange={(open) => {
          if (!open) {
            setBatchClassifyOpen(false)
            setBatchClassifyError(null)
            setBatchClassifyProgress(null)
          }
        }}
        title="Batch AI Classification"
        description="Classify unmapped questions using AI. This will analyze Bloom level and suggest Course Outcomes."
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setBatchClassifyOpen(false)
                setBatchClassifyError(null)
                setBatchClassifyProgress(null)
              }}
              disabled={batchClassifyLoading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleBatchClassify}
              disabled={batchClassifyLoading || !selectedSubjectId}
              className="gap-2"
            >
              {batchClassifyLoading ? (
                <>
                  <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
                  Processing...
                </>
              ) : (
                <>
                  <Sparkles className="size-4" aria-hidden="true" />
                  Start Classification
                </>
              )}
            </Button>
          </>
        }
      >
        {batchClassifyError && (
          <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {batchClassifyError}
          </div>
        )}
        {batchClassifyProgress && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm mb-1">
              <span>Processing questions</span>
              <span>{batchClassifyProgress.processed} / {batchClassifyProgress.total}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{
                  width: `${batchClassifyProgress.total > 0 ? (batchClassifyProgress.processed / batchClassifyProgress.total) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        )}
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>This will classify questions that don't have AI suggestions yet.</p>
          <p>Maximum 20 questions per batch. Each question takes ~2-3 seconds.</p>
          <p className="text-warning">Requires valid OpenAI API key configured on the server.</p>
        </div>
      </Modal>

      {/* AI Review Modal */}
      <Modal
        open={aiReviewOpen}
        onOpenChange={(open) => {
          if (!open) {
            setAiReviewOpen(false)
            setAiReviewMapping(null)
            setAiReviewError(null)
          }
        }}
        title="Review AI Suggestion"
        description="Review and accept, reject, or modify the AI-suggested Bloom level and Course Outcome."
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setAiReviewOpen(false)} disabled={aiReviewLoading}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleAiReviewAction("reject")}
              disabled={aiReviewLoading || !aiReviewMapping}
            >
              <XCircle className="size-4 mr-2" aria-hidden="true" />
              Reject Both
            </Button>
            <Button
              type="button"
              variant="default"
              onClick={() => handleAiReviewAction("accept")}
              disabled={aiReviewLoading || !aiReviewMapping}
              className="gap-2"
            >
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Accept Both
            </Button>
          </>
        }
      >
        {aiReviewError && (
          <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {aiReviewError}
          </div>
        )}
        {aiReviewMapping && (
          <div className="space-y-6">
            {/* Question Text */}
            <div>
              <Label className="text-sm font-medium">Question</Label>
              <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap bg-muted/50 rounded-lg p-3 max-h-40 overflow-auto">
                {aiReviewMapping.question}
              </p>
            </div>

            <Separator />

            {/* Bloom Level Review */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-medium">Bloom Level</Label>
                <QuestionTag
                  tone={AI_REVIEW_STATUS_TONE[aiReviewMapping.aiReviewStatus as AIReviewStatus] || "warning"}
                >
                  {aiReviewStatusLabel(aiReviewMapping.aiReviewStatus || "pending")}
                </QuestionTag>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {/* Current Teacher Assignment */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Current (Teacher)</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-2">
                      <QuestionTag
                        tone={aiReviewMapping.status === "approved" ? "success" : "neutral"}
                      >
                        {aiReviewMapping.suggestedBloom.charAt(0).toUpperCase() + aiReviewMapping.suggestedBloom.slice(1)}
                      </QuestionTag>
                      <span className="text-xs text-muted-foreground">Confidence: {aiReviewMapping.confidence}%</span>
                    </div>
                  </CardContent>
                </Card>

                {/* AI Suggestion */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                      AI Suggestion
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-2 mb-2">
                      <QuestionTag tone="primary">
                        {(() => {
                          const bloom = aiReviewMapping.aiSuggestedBloom
                          return bloom ? bloom.charAt(0).toUpperCase() + bloom.slice(1) : "—"
                        })()}
                      </QuestionTag>
                      <span className="text-xs text-muted-foreground">
                        Confidence: {aiReviewMapping.aiBloomConfidence || 0}%
                      </span>
                    </div>
                    {aiReviewMapping.aiBloomRationale && (
                      <p className="text-xs text-muted-foreground italic">"{aiReviewMapping.aiBloomRationale}"</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            <Separator />

            {/* Course Outcome Review */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-medium">Course Outcome</Label>
                <QuestionTag
                  tone={AI_REVIEW_STATUS_TONE[aiReviewMapping.aiReviewStatus as AIReviewStatus] || "warning"}
                >
                  {aiReviewStatusLabel(aiReviewMapping.aiReviewStatus || "pending")}
                </QuestionTag>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {/* Current Teacher Assignment */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Current (Teacher)</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-2">
                      <QuestionTag
                        tone={aiReviewMapping.learningOutcome !== "Unmapped" ? "primary" : "neutral"}
                      >
                        {aiReviewMapping.learningOutcome || "Unmapped"}
                      </QuestionTag>
                    </div>
                  </CardContent>
                </Card>

                {/* AI Suggestion */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                      AI Suggestion
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-2 mb-2">
                      <QuestionTag tone={aiReviewMapping.aiSuggestedCO ? "primary" : "neutral"}>
                        {aiReviewMapping.aiSuggestedCO || "None"}
                      </QuestionTag>
                      <span className="text-xs text-muted-foreground">
                        Confidence: {aiReviewMapping.aiCOConfidence || 0}%
                      </span>
                    </div>
                    {aiReviewMapping.aiCORationale && (
                      <p className="text-xs text-muted-foreground italic">"{aiReviewMapping.aiCORationale}"</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Action Buttons for Individual Accept/Reject */}
            <div className="pt-4 border-t flex flex-wrap gap-2">
              <Button
                variant="default"
                size="sm"
                onClick={() => handleAiReviewAction("accept")}
                disabled={aiReviewLoading}
              >
                <CheckCircle2 className="size-3.5 mr-1.5" aria-hidden="true" />
                Accept Both
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAiReviewAction("reject")}
                disabled={aiReviewLoading}
              >
                <XCircle className="size-3.5 mr-1.5" aria-hidden="true" />
                Reject Both
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  )
}