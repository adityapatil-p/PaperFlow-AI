import { useState } from "react"
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  AlertCircle,
  Zap,
  Loader2,
} from "lucide-react"

import { subjectLabel } from "@/lib/question-bank"
import { QuestionTag } from "@/components/question-bank/QuestionTag"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import type { PreviousPaper } from "@/lib/previous-papers"
import { apiExtractQuestions } from "@/lib/api"

const EXAM_TYPE_TONE: Record<string, "primary" | "success" | "warning" | "danger" | "neutral"> = {
  "University Examination": "primary",
  MST: "warning",
  PUT: "success",
  "Internal Examination": "neutral",
  "College Examination": "neutral",
  "Other Verified Source": "neutral",
}

const INSTITUTION_TYPE_ICON: Record<string, typeof Building2> = {
  University: GraduationCap,
  College: Building2,
  Institute: Building2,
  Other: Building2,
}

export function PreviousPaperCard({
  paper,
  onView,
}: {
  paper: PreviousPaper
  onView: () => void
}) {
  const InstIcon = INSTITUTION_TYPE_ICON[paper.institutionType ?? "Other"] ?? Building2
  const [extracting, setExtracting] = useState(false)
  const [extractionStatus, setExtractionStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [extractionResult, setExtractionResult] = useState<string | null>(null)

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
          const result = await apiExtractQuestions(paper.id, file)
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

  return (
    <article className="group flex flex-col rounded-2xl border border-border bg-card p-5 shadow-clay-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-border/80 hover:shadow-clay sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium leading-relaxed tracking-tight text-foreground line-clamp-2">
            {paper.title}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <InstIcon className="size-3.5 shrink-0" aria-hidden="true" />
              {paper.institution ?? paper.universityId}
            </span>
            {paper.courseCode && (
              <>
                <span className="size-1 rounded-full bg-border" aria-hidden="true" />
                <span className="font-medium text-foreground/80">{paper.courseCode}</span>
              </>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {paper.isDemo && (
            <QuestionTag tone="warning">Demo</QuestionTag>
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
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <FileText className="size-3.5 shrink-0" aria-hidden="true" />
          {subjectLabel(paper.subjectId ?? paper.subject)}
        </span>
        {paper.examType && (
          <>
            <span className="size-1 rounded-full bg-border" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
              {paper.examType}
            </span>
          </>
        )}
        {paper.session && (
          <>
            <span className="size-1 rounded-full bg-border" aria-hidden="true" />
            <span>{paper.session}</span>
          </>
        )}
        <span className="size-1 rounded-full bg-border" aria-hidden="true" />
        <span>{paper.year}</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {paper.examType && (
          <QuestionTag tone={EXAM_TYPE_TONE[paper.examType] ?? "neutral"}>
            {paper.examType}
          </QuestionTag>
        )}
        {paper.totalMarks && (
          <QuestionTag tone="primary">
            {paper.totalMarks} Marks
          </QuestionTag>
        )}
        {paper.semester && (
          <QuestionTag>
            Sem {paper.semester}
          </QuestionTag>
        )}
      </div>

      {paper.verificationNote && (
        <p className="mt-3 text-[11px] text-muted-foreground/70 italic">
          {paper.verificationNote}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
          <Clock className="size-3.5" aria-hidden="true" />
          {paper.questionCount && paper.questionCount > 0 ? (
            <>{paper.questionCount} questions extracted</>
          ) : (
            <span className="italic">Question extraction pending</span>
          )}
          {" · "}
          {paper.pages > 0 ? <>{paper.pages} pages</> : <span>PDF accessible</span>}
        </span>
        <div className="flex items-center gap-1">
          {paper.sourceUrl && (
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href={paper.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                  aria-label="Open source"
                >
                  <ExternalLink className="size-[15px]" aria-hidden="true" />
                </a>
              </TooltipTrigger>
              <TooltipContent side="top">Open Source</TooltipContent>
            </Tooltip>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="View paper"
                onClick={(e) => { e.stopPropagation(); onView() }}
                className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <Eye className="size-[15px]" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">View Paper</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={extracting}
                onClick={(e) => { e.stopPropagation(); handleExtract() }}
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
                    Extract
                  </>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">Extract Questions</TooltipContent>
          </Tooltip>
        </div>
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
    </article>
  )
}
