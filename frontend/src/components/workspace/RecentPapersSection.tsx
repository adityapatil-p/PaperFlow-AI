import { FilePlus2, FileText } from "lucide-react"

import { EmptyState } from "@/components/workspace/EmptyState"
import { SectionCard } from "@/components/workspace/SectionCard"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type PaperStatus = "draft" | "in-progress" | "generated" | "completed"

export interface Paper {
  id: string
  name: string
  subject: string
  examType: string
  updatedAt: string
  status: PaperStatus
}

const STATUS_STYLES: Record<PaperStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-muted text-muted-foreground" },
  "in-progress": { label: "In Progress", className: "bg-warning/10 text-warning" },
  generated: { label: "Generated", className: "bg-primary/10 text-primary" },
  completed: { label: "Completed", className: "bg-success/10 text-success" },
}

function StatusBadge({ status }: { status: PaperStatus }) {
  const style = STATUS_STYLES[status]
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        style.className,
      )}
    >
      {style.label}
    </span>
  )
}

export function RecentPapersSection({ papers = [] }: { papers?: Paper[] }) {
  return (
    <SectionCard title="Recent Papers">
      {papers.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No papers yet"
          description="Papers you generate will appear here."
          action={
            <Button variant="outline" size="sm" className="gap-1.5">
              <FilePlus2 className="size-3.5" aria-hidden="true" />
              Create Paper
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {papers.map((paper) => (
            <li
              key={paper.id}
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/50 p-3.5 transition-colors hover:border-border hover:bg-muted/50"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <FileText className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{paper.name}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {paper.subject} · {paper.examType} · {paper.updatedAt}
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
