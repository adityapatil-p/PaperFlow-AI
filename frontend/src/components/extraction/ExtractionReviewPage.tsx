import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Loader2, AlertTriangle, ArrowLeft, CheckCircle2, ShieldCheck, Edit, Loader } from "lucide-react"
import { Button } from "@/components/ui/button"
import { apiGetExtractionStatus, apiUpdateQuestion, type ExtractionStatusData } from "@/lib/api"
import { questionToApiInput, type Question } from "@/lib/question-bank"
import { QuestionModal } from "@/components/question-bank/QuestionModal"
import { QuestionTag } from "@/components/question-bank/QuestionTag"
import { verificationLabel, extractionStatusLabel } from "@/lib/question-bank"

interface ExtractedQuestion {
  _id: string
  questionNumber: string
  extractionStatus: string
  reviewStatus: string
  marks: number
  sourcePage: number
  createdAt: string
  questionText: string
  subjectId?: string
  subject?: string
  unit?: string
  bloomLevel?: string
  courseOutcome?: string
  questionType?: string
}

function getExtractionTone(status: string): "neutral" | "primary" | "success" | "warning" | "danger" {
  switch (status) {
    case "Verified": return "success"
    case "Extracted": return "warning"
    case "Manual": return "neutral"
    default: return "neutral"
  }
}

function getVerificationTone(status: string): "neutral" | "primary" | "success" | "warning" | "danger" {
  switch (status) {
    case "Approved":
    case "Reviewed": return "success"
    case "Pending": return "warning"
    case "Rejected": return "danger"
    default: return "warning"
  }
}

export function ExtractionReviewPage() {
  const { sourcePaperId } = useParams<{ sourcePaperId: string }>()
  const navigate = useNavigate()

  const [data, setData] = useState<ExtractionStatusData | null>(null)
  const [questions, setQuestions] = useState<ExtractedQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [extracting, setExtracting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    if (!sourcePaperId) return
    const paperId = sourcePaperId
    let cancelled = false

    async function loadStatus() {
      try {
        setLoading(true)
        const response = await apiGetExtractionStatus(paperId)
        if (cancelled) return
        setData(response)
        setQuestions(response.questions as ExtractedQuestion[])
        setError(null)
      } catch (err) {
        if (cancelled) return
        const message = err instanceof Error ? err.message : "Failed to load extraction status"
        setError(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadStatus()
    return () => { cancelled = true }
  }, [sourcePaperId])

  async function handleExtract() {
    if (!sourcePaperId || extracting) return
    setExtracting(true)
    try {
      // This would need the PDF file - for now we show an error
      // In a real flow, the user would have uploaded the PDF earlier
      setError("PDF file required for extraction. Please upload the source paper PDF first.")
    } catch (err) {
      console.error("Extraction failed:", err)
    } finally {
      setExtracting(false)
    }
  }

  async function handleApprove(questionId: string) {
    setUpdating(questionId)
    try {
      await apiUpdateQuestion(questionId, { reviewStatus: "Approved" })
      setQuestions((current) =>
        current.map((q) => (q._id === questionId ? { ...q, reviewStatus: "Approved" } : q))
      )
      if (data) {
        setData({
          ...data,
          approvedCount: data.approvedCount + 1,
          pendingReview: data.pendingReview - 1,
        })
      }
    } catch (err) {
      console.error("Failed to approve:", err)
    } finally {
      setUpdating(null)
    }
  }

  async function handleVerify(questionId: string) {
    setUpdating(questionId)
    try {
      await apiUpdateQuestion(questionId, { extractionStatus: "Verified" })
      setQuestions((current) =>
        current.map((q) => (q._id === questionId ? { ...q, extractionStatus: "Verified" } : q))
      )
      if (data) {
        setData({
          ...data,
          reviewedCount: data.reviewedCount + 1,
        })
      }
    } catch (err) {
      console.error("Failed to verify:", err)
    } finally {
      setUpdating(null)
    }
  }

  function handleEdit(question: ExtractedQuestion) {
    const mapped: Question = {
      id: question._id,
      text: question.questionText,
      modelAnswer: "",
      subject: question.subjectId || "",
      subjectId: question.subjectId || "",
      unit: question.unit || "",
      bloomLevel: (question.bloomLevel?.toLowerCase() as any) || "understand",
      difficulty: "medium",
      marks: question.marks,
      type: (question.questionType?.toLowerCase().replace(/\s+/g, "-") as any) || "short-answer",
      status: question.reviewStatus === "Approved" ? "ready" : "draft",
      verificationStatus: question.reviewStatus === "Approved" ? "verified" : "pending",
      co: question.courseOutcome || "Unmapped",
      keywords: [],
      source: "Extracted",
      sourcePaperId: sourcePaperId,
      extractionStatus: question.extractionStatus === "Verified" ? "verified" : "pending",
      sourcePage: question.sourcePage,
      questionNumber: question.questionNumber,
      createdAt: question.createdAt,
      updatedAt: new Date().toISOString(),
      usageCount: 0,
      teacherNotes: "",
      usageHistory: [],
      recentEdits: [],
    }
    setSelectedQuestion(mapped)
    setModalOpen(true)
  }

  async function handleSave(question: Question): Promise<Question> {
    const subjectId = question.subjectId || question.subject
    const { question: saved } = await apiUpdateQuestion(
      question.id,
      questionToApiInput(question, subjectId),
    )
    setQuestions((current) =>
      current.map((item) =>
        item._id === saved._id
          ? {
              ...item,
              questionText: saved.questionText,
              marks: saved.marks,
              unit: saved.unit ?? "",
              bloomLevel: saved.bloomLevel ?? "Unclassified",
              courseOutcome: saved.courseOutcome ?? "Unmapped",
              questionType: saved.questionType ?? "Short Answer",
              reviewStatus: saved.reviewStatus ?? "Pending",
            }
          : item,
      ),
    )
    return question
  }

  function handleClose() {
    setModalOpen(false)
    setSelectedQuestion(null)
  }

  function handleBack() {
    navigate("/workspace/previous-papers")
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
          <span className="ml-3 text-sm text-muted-foreground">Loading extraction status...</span>
        </div>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="flex flex-col items-center rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <AlertTriangle className="size-12 text-destructive" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-foreground">Unable to Load Extraction</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={handleBack} className="mt-4">
            <ArrowLeft className="size-4 mr-2" aria-hidden="true" />
            Back to Previous Papers
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Extraction Review</h1>
          <p className="mt-1 text-sm text-muted-foreground">Review and approve extracted questions from source paper</p>
        </div>
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="size-4 mr-2" aria-hidden="true" />
          Back
        </Button>
      </div>

      {/* Summary Cards */}
      {data && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Total Questions</p>
            <p className="mt-1 text-3xl font-bold text-foreground">{data.totalQuestions}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Extracted</p>
            <p className="mt-1 text-3xl font-bold text-primary">{data.extractedCount}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Pending Review</p>
            <p className="mt-1 text-3xl font-bold text-warning">{data.pendingReview}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Reviewed</p>
            <p className="mt-1 text-3xl font-bold text-primary">{data.reviewedCount}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Approved</p>
            <p className="mt-1 text-3xl font-bold text-success">{data.approvedCount}</p>
          </div>
        </div>
      )}

      {/* Questions Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="border-b border-border/60 bg-muted/30 px-5 py-3 sm:px-6">
          <h2 className="text-base font-semibold tracking-tight text-foreground">Extracted Questions</h2>
        </div>

        {questions.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <Loader className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-base font-semibold tracking-tight text-foreground">No Extracted Questions</h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {data?.totalQuestions === 0
                ? "No questions have been extracted from this paper yet."
                : "Questions will appear here after extraction."}
            </p>
            {!extracting && data?.totalQuestions === 0 && (
              <Button onClick={handleExtract} className="mt-4" disabled={extracting}>
                <Loader2 className={`size-4 ${extracting ? "animate-spin" : ""}`} aria-hidden="true" />
                {extracting ? "Extracting…" : "Extract Questions"}
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/60 bg-muted/30">
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Q.No</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Question Text</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Unit</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Marks</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Extraction</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Review</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Page</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((q) => (
                  <tr key={q._id} className="border-b border-border/60 last:border-b-0 hover:bg-muted/30">
                    <td className="px-4 py-3 text-sm font-medium text-foreground">Q{q.questionNumber}</td>
                    <td className="px-4 py-3 text-sm text-foreground max-w-md truncate" title={q.questionText}>
                      {q.questionText}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{q.unit || "—"}</td>
                    <td className="px-4 py-3 text-sm font-medium tabular-nums text-foreground">{q.marks}</td>
                    <td className="px-4 py-3">
                      <QuestionTag tone={getExtractionTone(q.extractionStatus)} dot>
                        {extractionStatusLabel(q.extractionStatus)}
                      </QuestionTag>
                    </td>
                    <td className="px-4 py-3">
                      <QuestionTag tone={getVerificationTone(q.reviewStatus)} dot>
                        {verificationLabel(q.reviewStatus)}
                      </QuestionTag>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{q.sourcePage || "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(q)}
                          disabled={updating === q._id}
                        >
                          <Edit className="size-3.5" aria-hidden="true" />
                        </Button>
                        {q.reviewStatus !== "Approved" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleApprove(q._id)}
                            disabled={updating === q._id}
                          >
                            <CheckCircle2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        )}
                        {q.extractionStatus !== "Verified" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleVerify(q._id)}
                            disabled={updating === q._id}
                          >
                            <ShieldCheck className="size-3.5" aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <QuestionModal
        open={modalOpen}
        onOpenChange={handleClose}
        initial={selectedQuestion}
        onSave={handleSave}
      />
    </div>
  )
}