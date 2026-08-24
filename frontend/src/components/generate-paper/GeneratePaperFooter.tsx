import { FileDown, FileText, RefreshCw, Sparkles } from "lucide-react"

import type { GeneratedPaper } from "@/lib/generate-paper"
import { Button } from "@/components/ui/button"

export function GeneratePaperFooter({
  paper,
  downloading,
  onDownload,
  onGenerateAnother,
}: {
  paper: GeneratedPaper
  downloading: "pdf" | "docx" | null
  onDownload: (format: "pdf" | "docx") => void
  onGenerateAnother: () => void
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-clay-sm lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-tight text-foreground">
          Set {paper.set} paper is ready
        </p>
        <p className="mt-1 text-[12px] text-muted-foreground">
          {paper.blueprint.patternLabel} · {paper.metadata.maximumMarks} marks ·{" "}
          {paper.questionGroups.length} groups · {paper.blueprint.totalQuestions} sub-questions
        </p>
      </div>

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
        <Button
          type="button"
          variant="outline"
          onClick={onGenerateAnother}
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Generate Another
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => onDownload("docx")}
          disabled={downloading !== null}
        >
          <FileText className="size-4" aria-hidden="true" />
          {downloading === "docx" ? "Preparing DOCX…" : "Download DOCX"}
        </Button>
        <Button type="button" onClick={() => onDownload("pdf")} disabled={downloading !== null}>
          <FileDown className="size-4" aria-hidden="true" />
          {downloading === "pdf" ? "Preparing PDF…" : "Download PDF"}
        </Button>
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
        <Sparkles className="size-3" aria-hidden="true" />
        Mock downloads
      </p>
    </div>
  )
}
