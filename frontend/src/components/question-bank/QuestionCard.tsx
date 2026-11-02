import type { LucideIcon } from "lucide-react"
import {
  Archive,
  ArchiveRestore,
  Award,
  BookMarked,
  BookOpen,
  Building2,
  CalendarDays,
  Check,
  Copy,
  Pencil,
  Repeat,
  Trash2,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  BLOOM_TONE,
  DIFFICULTY_TONE,
  EXTRACTION_STATUS_TONE,
  VERIFICATION_TONE,
  bloomLevelLabel,
  difficultyLabel,
  examTypeLabel,
  extractionStatusLabel,
  formatDateLabel,
  questionTypeLabel,
  subjectLabel,
  verificationLabel,
  type Question,
} from "@/lib/question-bank"
import { QuestionStatusBadge } from "@/components/question-bank/QuestionStatusBadge"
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
  testId,
}: {
  icon: LucideIcon
  label: string
  onClick: (event: React.MouseEvent) => void
  destructive?: boolean
  testId?: string
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          data-testid={testId}
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 opacity-100",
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

export function QuestionCard({
  question,
  isSelected,
  isChecked,
  onSelect,
  onToggleCheck,
  onEdit,
  onDuplicate,
  onArchive,
  onDelete,
}: {
  question: Question
  isSelected: boolean
  isChecked?: boolean
  onSelect: () => void
  onToggleCheck?: () => void
  onEdit: () => void
  onDuplicate: () => void
  onArchive: () => void
  onDelete: () => void
}) {
  const isArchived = question.status === "archived"

  return (
    <article
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        "cursor-pointer rounded-2xl border bg-card p-4 shadow-clay-sm outline-none transition-[transform,box-shadow,border-color] duration-300 focus-visible:ring-2 focus-visible:ring-ring/50 sm:p-5",
        isSelected
          ? "border-primary/40 ring-1 ring-primary/20 hover:shadow-clay"
          : "border-border hover:-translate-y-1 hover:border-border/80 hover:shadow-clay",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          {onToggleCheck ? (
            <button
              type="button"
              aria-label={isChecked ? "Deselect question" : "Select question"}
              onClick={(event) => {
                event.stopPropagation()
                onToggleCheck()
              }}
              className={cn(
                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors",
                isChecked
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-transparent hover:border-primary/50",
              )}
            >
              {isChecked ? <Check className="size-3" aria-hidden="true" /> : null}
            </button>
          ) : null}
          <p className="min-w-0 flex-1 text-[15px] font-medium leading-relaxed tracking-tight text-foreground">
            {question.text}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <QuestionStatusBadge status={question.status} />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
          {subjectLabel(question.subject)}
        </span>
        <span className="size-1 rounded-full bg-border" aria-hidden="true" />
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <BookMarked className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{question.unit}</span>
        </span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          {formatDateLabel(question.createdAt)}
        </span>
      </div>

      {question.paperSource ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground/80">
          <span className="inline-flex items-center gap-1">
            <Building2 className="size-3 shrink-0" aria-hidden="true" />
            {question.paperSource.institution}
          </span>
          {question.paperSource.session && question.paperSource.year ? (
            <>
              <span className="size-0.5 rounded-full bg-border" aria-hidden="true" />
              <span>
                {question.paperSource.session} {question.paperSource.year}
              </span>
            </>
          ) : null}
          {question.paperSource.examType ? (
            <>
              <span className="size-0.5 rounded-full bg-border" aria-hidden="true" />
              <span>{examTypeLabel(question.paperSource.examType)}</span>
            </>
          ) : null}
        </div>
      ) : null}

      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        <QuestionTag className={BLOOM_TONE[question.bloomLevel]}>
          {bloomLevelLabel(question.bloomLevel)}
        </QuestionTag>
        <QuestionTag className={DIFFICULTY_TONE[question.difficulty]}>
          {difficultyLabel(question.difficulty)}
        </QuestionTag>
        <QuestionTag tone="primary">
          <Award className="size-3" aria-hidden="true" />
          {question.marks} {question.marks === 1 ? "Mark" : "Marks"}
        </QuestionTag>
        <QuestionTag>{questionTypeLabel(question.type)}</QuestionTag>
        <QuestionTag className={VERIFICATION_TONE[question.verificationStatus]} dot>
          {verificationLabel(question.verificationStatus)}
        </QuestionTag>
        {question.extractionStatus ? (
          <QuestionTag className={EXTRACTION_STATUS_TONE[question.extractionStatus]}>
            {extractionStatusLabel(question.extractionStatus)}
          </QuestionTag>
        ) : null}
      </div>

      {question.sourcePage || question.questionNumber ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground/80">
          {question.questionNumber ? (
            <span>Q{question.questionNumber}</span>
          ) : null}
          {question.sourcePage ? (
            <span>Page {question.sourcePage}</span>
          ) : null}
        </div>
      ) : null}

      {question.keywords.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {question.keywords.map((keyword) => (
            <span
              key={keyword}
              className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
            >
              #{keyword}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
          <Repeat className="size-3.5" aria-hidden="true" />
          Used {question.usageCount} {question.usageCount === 1 ? "time" : "times"}
        </span>
        <div className="flex items-center gap-0.5">
          <ActionButton icon={Pencil} label="Edit" testId="question-edit-btn" onClick={(event) => { event.stopPropagation(); onEdit() }} />
          <ActionButton icon={Copy} label="Duplicate" testId="question-duplicate-btn" onClick={(event) => { event.stopPropagation(); onDuplicate() }} />
          <ActionButton
            icon={isArchived ? ArchiveRestore : Archive}
            label={isArchived ? "Restore" : "Archive"}
            testId={isArchived ? "question-restore-btn" : "question-archive-btn"}
            onClick={(event) => { event.stopPropagation(); onArchive() }}
          />
          <ActionButton icon={Trash2} label="Delete" destructive testId="question-delete-btn" onClick={(event) => { event.stopPropagation(); onDelete() }} />
        </div>
      </div>
    </article>
  )
}
