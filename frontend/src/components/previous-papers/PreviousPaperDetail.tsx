import { useState } from "react"
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  Hash,
  BookOpen,
  Award,
  AlertCircle,
  ClipboardList,
  Zap,
  Loader2,
  Search,
} from "lucide-react"

import { subjectLabel } from "@/lib/question-bank"
import { QuestionTag } from "@/components/question-bank/QuestionTag"
import { Modal } from "@/components/ui/modal"
import { Button } from "@/components/ui/button"
import type { PreviousPaper } from "@/lib/previous-papers"
import { apiExtractQuestions } from "@/lib/api"
import { useNavigate } from "react-router-dom"

const EXAM_TYPE_TONE: Record<string, "primary" | "success" | "warning" | "danger" | "neutral"> = {
  "University Examination": "primary",
  MST: "warning",
  PUT: "success",
  "Internal Examination": "neutral",
  "College Examination": "neutral",
  "Other Verified Source": "neutral",
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof FileText
  label: string
  value: string | number | undefined
}) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-sm text-foreground">{value}</p>
      </div>
    </div>
  )
}

export function PreviousPaperDetail({
  paper,
  open,
  onClose,
}: {
  paper: PreviousPaper | null
  open: boolean
  onClose: () => void
}) {
  const navigate = useNavigate()
  const [extracting, setExtracting] = useState(false)
  const [extractionStatus, setExtractionStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [extractionResult, setExtractionResult] = useState<string | null>(null)

  if (!paper) return null
  const currentPaper = paper

  async function handleExtract() {
    if (extracting) return
    setExtracting(true)
    setExtractionStatus("loading")
    setExtractionResult(null)
    try {
      const input = document.createElement("input")
      input.type = "file"
      input.accept = "application/pdf"
      input.onchange = async () => {
        const file = input.files?.[0]
        if (!file) {
          setExtracting(false)
          setExtractionStatus("idle")
          return
        }
        try {
          const result = await apiExtractQuestions(currentPaper.id, file)
          setExtractionStatus("success")
          setExtractionResult(`Extracted ${result.extractedCount} questions (${result.requiresOcr ? "OCR required" : "text-based"})`)
        } catch (err) {
          setExtractionStatus("error")
          setExtractionResult(err instanceof Error ? err.message : "Extraction failed")
        } finally {
          setExtracting(false)
        }
      }
      input.click()
    } catch {
      setExtracting(false)
      setExtractionStatus("error")
      setExtractionResult("Failed to start extraction")
    }
  }

  function handleReviewExtraction() {
    navigate(`/workspace/extraction/${currentPaper.id}`)
    onClose()
  }

  return (
    <Modal
      open={open}
      onOpenChange={onClose}
      title={paper.title}
      description={`${paper.institution ?? paper.universityId} · ${paper.courseCode ?? paper.subject}`}
      panelClassName="max-w-2xl"
    >
      <div className="space-y-6">
        {/* Header badges */}
        <div className="flex flex-wrap items-center gap-2">
          {paper.examType && (
            <QuestionTag tone={EXAM_TYPE_TONE[paper.examType] ?? "neutral"}>
              {paper.examType}
            </QuestionTag>
          )}
          {paper.session && (
            <QuestionTag>{paper.session} {paper.year}</QuestionTag>
          )}
          {paper.totalMarks && (
            <QuestionTag tone="primary">
              <Award className="size-3" aria-hidden="true" />
              {paper.totalMarks} Marks
            </QuestionTag>
          )}
          {paper.semester && (
            <QuestionTag>Semester {paper.semester}</QuestionTag>
          )}
          {paper.verified ? (
            <QuestionTag tone="success" dot>
              <CheckCircle2 className="size-3" aria-hidden="true" />
              Verified
            </QuestionTag>
          ) : (
            <QuestionTag tone="neutral" dot>
              <AlertCircle className="size-3" aria-hidden="true" />
              Unverified
            </QuestionTag>
          )}
        </div>

        {/* Paper information grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InfoRow icon={Building2} label="Institution" value={paper.institution ?? paper.universityId} />
          <InfoRow icon={GraduationCap} label="University" value={paper.university ?? paper.universityName} />
          <InfoRow icon={BookOpen} label="Subject" value={subjectLabel(paper.subjectId ?? paper.subject)} />
          <InfoRow icon={Hash} label="Course Code" value={paper.courseCode} />
          <InfoRow icon={FileText} label="Course" value={paper.course} />
          <InfoRow icon={ClipboardList} label="Branch" value={paper.branchFull ?? paper.branch} />
          <InfoRow icon={CalendarDays} label="Exam Type" value={paper.examType} />
          <InfoRow icon={CalendarDays} label="Session & Year" value={paper.session && paper.year ? `${paper.session} ${paper.year}` : paper.year} />
          <InfoRow icon={Award} label="Total Marks" value={paper.totalMarks} />
          <InfoRow icon={FileText} label="Scheme" value={paper.scheme} />
        </div>

        {/* Source information */}
        {paper.sourceName && (
          <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Source Information</p>
            <p className="mt-1.5 text-sm text-foreground">{paper.sourceName}</p>
            {paper.verificationNote && (
              <p className="mt-1 text-xs text-muted-foreground italic">{paper.verificationNote}</p>
            )}
          </div>
        )}

        {/* Question preview */}
        {paper.preview && paper.preview.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Question Preview</h4>
            <div className="space-y-2">
              {paper.preview.map((question, index) => (
                <div
                  key={index}
                  className="flex gap-3 rounded-xl border border-border/60 bg-background/50 px-4 py-3"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
                    {index + 1}
                  </span>
                  <p className="text-sm text-foreground/80">{question}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No preview available */}
        {(!paper.preview || paper.preview.length === 0) && (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-8 text-center">
            <FileText className="mx-auto size-8 text-muted-foreground/50" aria-hidden="true" />
            <p className="mt-3 text-sm text-muted-foreground">
              Paper preview is not available for this source yet.
            </p>
            {paper.sourceUrl && (
              <a
                href={paper.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                View Paper
              </a>
            )}
          </div>
        )}

        {/* Extraction section */}
        <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Question Extraction</p>
              <p className="mt-0.5 text-sm text-foreground">
                Extract questions from the PDF for this paper.
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              disabled={extracting}
              onClick={handleExtract}
              className="gap-1.5"
            >
              {extracting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  Extracting...
                </>
              ) : (
                <>
                  <Zap className="size-3.5" aria-hidden="true" />
                  Extract Questions
                </>
              )}
            </Button>
          </div>
          {extractionStatus !== "idle" && (
            <div className="mt-3 p-3 rounded-lg text-xs"
              style={{
                backgroundColor: extractionStatus === "success" ? "rgba(34, 197, 94, 0.1)" :
                  extractionStatus === "error" ? "rgba(239, 68, 68, 0.1)" : "rgba(59, 130, 246, 0.1)",
                color: extractionStatus === "success" ? "#22c55e" :
                  extractionStatus === "error" ? "#ef4444" : "#3b82f6",
                border: `1px solid ${extractionStatus === "success" ? "#22c55e" :
                  extractionStatus === "error" ? "#ef4444" : "#3b82f6"}`
              }}
            >
              {extractionResult}
            </div>
          )}
          {extractionStatus === "success" && (
            <Button
              variant="default"
              size="sm"
              onClick={handleReviewExtraction}
              className="mt-3 gap-1.5"
            >
              <Search className="size-3.5" aria-hidden="true" />
              Review Extracted Questions
            </Button>
          )}
        </div>

        {/* Question preview */}
        {paper.preview && paper.preview.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Question Preview</h4>
            <div className="space-y-2">
              {paper.preview.map((question, index) => (
                <div
                  key={index}
                  className="flex gap-3 rounded-xl border border-border/60 bg-background/50 px-4 py-3"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
                    {index + 1}
                  </span>
                  <p className="text-sm text-foreground/80">{question}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No preview available */}
        {(!paper.preview || paper.preview.length === 0) && (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-8 text-center">
            <FileText className="mx-auto size-8 text-muted-foreground/50" aria-hidden="true" />
            <p className="mt-3 text-sm text-muted-foreground">
              Paper preview is not available for this source yet.
            </p>
            {paper.sourceUrl && (
              <a
                href={paper.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                View Paper
              </a>
            )}
          </div>
        )}

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-4">
          <span className="text-xs text-muted-foreground">
            {paper.questionCount} questions · {paper.pages} pages
          </span>
          <div className="flex items-center gap-2">
            {paper.sourceUrl && (
              <Button variant="outline" size="sm" asChild>
                <a
                  href={paper.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gap-1.5"
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  Open Source
                </a>
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
