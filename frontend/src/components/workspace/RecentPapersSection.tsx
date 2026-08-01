import { useNavigate } from "react-router-dom"
import { ChevronRight, FilePlus2, FileText, Files } from "lucide-react"

import paperStack from "@/assets/images/illustrations/paper-stack.svg"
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
  const navigate = useNavigate()

  return (
    <SectionCard
      icon={Files}
      title="Recent Papers"
      action={
        papers.length > 0 ? (
          <button
            type="button"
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
          illustration={
            <img src={paperStack} alt="" className="size-32 sm:size-36" aria-hidden="true" />
          }
          title="No papers yet"
          description="Papers you generate will appear here."
          action={
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => navigate("/workspace/create")}
            >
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
              className="flex items-center gap-3.5 rounded-xl border border-border/70 bg-background/50 p-4 transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-border hover:bg-muted/60"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <FileText className="size-[18px]" aria-hidden="true" />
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
