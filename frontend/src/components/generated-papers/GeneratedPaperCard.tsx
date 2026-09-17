import type { LucideIcon } from "lucide-react"
import {
  Award,
  BookOpen,
  CalendarDays,
  Clock,
  Copy,
  Download,
  Eye,
  Trash2,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { subjectLabel } from "@/lib/question-bank"
import {
  GENERATED_PAPER_STATUS_LABELS,
  GENERATED_PAPER_STATUS_TONE,
  recordDateLabel,
  recordPatternLabel,
  recordTimeLabel,
  type GeneratedPaperRecord,
} from "@/lib/generated-papers"
import { QuestionTag } from "@/components/question-bank/QuestionTag"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

function ActionButton({
  icon: Icon,
  label,
  onClick,
  destructive,
}: {
  icon: LucideIcon
  label: string
  onClick: (event: React.MouseEvent) => void
  destructive?: boolean
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
            destructive && "hover:bg-destructive/10 hover:text-destructive",
          )}
        >
          <Icon className="size-[15px]" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  )
}

export function GeneratedPaperCard({
  record,
  onPreview,
  onDownload,
  onDuplicate,
  onDelete,
}: {
  record: GeneratedPaperRecord
  onPreview: () => void
  onDownload: () => void
  onDuplicate: () => void
  onDelete: () => void
}) {
  return (
    <article className="group flex flex-col rounded-2xl border border-border bg-card p-5 shadow-clay-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-border/80 hover:shadow-clay sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <p className="min-w-0 flex-1 text-[15px] font-medium leading-relaxed tracking-tight text-foreground">
          {record.name}
        </p>
        <div className="flex shrink-0 items-center gap-1.5">
          {record.isDemo && (
            <QuestionTag tone="warning">Sample</QuestionTag>
          )}
          <QuestionTag tone={GENERATED_PAPER_STATUS_TONE[record.status]} dot>
            {GENERATED_PAPER_STATUS_LABELS[record.status]}
          </QuestionTag>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
          {subjectLabel(record.subject)}
        </span>
        <span className="size-1 rounded-full bg-border" aria-hidden="true" />
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
          {recordDateLabel(record)}
        </span>
        <span className="size-1 rounded-full bg-border" aria-hidden="true" />
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
          {recordTimeLabel(record)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <QuestionTag tone="primary">
          <Award className="size-3" aria-hidden="true" />
          {record.marks} Marks
        </QuestionTag>
        <QuestionTag>{recordPatternLabel(record)}</QuestionTag>
        {record.sets.map((set) => (
          <QuestionTag key={set} tone="neutral">
            Set {set}
          </QuestionTag>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
          <Eye className="size-3.5" aria-hidden="true" />
          {record.sets.length} {record.sets.length === 1 ? "set" : "sets"} available
        </span>
        <div className="flex items-center gap-0.5">
          <ActionButton icon={Eye} label="Preview" onClick={(event) => { event.stopPropagation(); onPreview() }} />
          <ActionButton icon={Download} label="Download" onClick={(event) => { event.stopPropagation(); onDownload() }} />
          <ActionButton icon={Copy} label="Duplicate" onClick={(event) => { event.stopPropagation(); onDuplicate() }} />
          <ActionButton icon={Trash2} label="Delete" destructive onClick={(event) => { event.stopPropagation(); onDelete() }} />
        </div>
      </div>
    </article>
  )
}
