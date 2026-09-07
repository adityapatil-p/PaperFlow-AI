import { useNavigate } from "react-router-dom"
import { ChevronRight, FilePlus2, FileText } from "lucide-react"

import { EmptyState } from "@/components/workspace/EmptyState"
import { SectionCard } from "@/components/workspace/SectionCard"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  GENERATED_PAPER_SEED,
  GENERATED_PAPER_STATUS_LABELS,
  recordDateLabel,
  type GeneratedPaperStatus,
} from "@/lib/generated-papers"
import { subjectLabel } from "@/lib/question-bank"

const STATUS_TONE: Record<GeneratedPaperStatus, string> = {
  ready: "bg-success/10 text-success",
  draft: "bg-warning/10 text-warning",
  archived: "bg-muted text-muted-foreground",
}

function StatusBadge({ status }: { status: GeneratedPaperStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        STATUS_TONE[status],
      )}
    >
      {GENERATED_PAPER_STATUS_LABELS[status]}
    </span>
  )
}

export function RecentPapersSection({ subjectId }: { subjectId?: string }) {
  const navigate = useNavigate()
  const papers = subjectId
    ? GENERATED_PAPER_SEED.filter((p) => p.subject === subjectId).slice(0, 5)
    : []

  return (
    <SectionCard
      icon={FileText}
      title="Recent Papers"
      action={
        papers.length > 0 ? (
          <button
            type="button"
            onClick={() => navigate("/workspace/generated-papers")}
            className="inline-flex items-center gap-0.5 rounded-lg px-1.5 py-1 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            View all
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        ) : undefined
      }
    >
      {papers.length === 0 ? (
        <EmptyState
          title="No papers yet"
          description="Papers you generate will appear here."
          action={
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => navigate("/workspace/generate-paper")}
            >
              <FilePlus2 className="size-3.5" aria-hidden="true" />
              Generate Paper
            </Button>
          }
        />
      ) : (
        <ul className="space-y-2">
          {papers.map((paper) => (
            <li
              key={paper.id}
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/50 px-4 py-3 transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-border hover:bg-muted/60"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <FileText className="size-[16px]" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{paper.name}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {subjectLabel(paper.subject)} · {paper.marks} marks · {recordDateLabel(paper)}
                </p>
              </div>
              <StatusBadge status={paper.status} />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  )
}
