import type { LucideIcon } from "lucide-react"
import {
  BookMarked,
  CheckCircle2,
  Eye,
  Pencil,
  XCircle,
  Sparkles,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { BLOOM_TONE, bloomLevelLabel, subjectLabel } from "@/lib/question-bank"
import {
  MAPPING_STATUS_TONE,
  confidenceTone,
  confidenceBar,
  mappingStatusLabel,
  type BloomMapping,
} from "@/lib/bloom-mapping"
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

export function BloomMappingTable({
  mappings,
  selectedId,
  onSelect,
  onView,
  onApprove,
  onEdit,
  onReject,
  onAiReview,
}: {
  mappings: BloomMapping[]
  selectedId: string | null
  onSelect: (id: string) => void
  onView: (id: string) => void
  onApprove: (id: string) => void
  onEdit: (id: string) => void
  onReject: (id: string) => void
  onAiReview?: (mapping: BloomMapping) => void
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-clay-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border/60">
              {["Question", "Subject / Unit", "Bloom Level", "Confidence", "Status", ""].map(
                (heading, index) => (
                  <th
                    key={heading}
                    className={cn(
                      "px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
                      index === 5 && "w-32",
                    )}
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {mappings.map((mapping) => {
              const isSelected = mapping.id === selectedId
              const approved = mapping.status === "approved"
              return (
                <tr
                  key={mapping.id}
                  onClick={() => onSelect(mapping.id)}
                  className={cn(
                    "cursor-pointer border-b border-border/40 transition-colors last:border-b-0",
                    isSelected
                      ? "bg-primary/[0.04]"
                      : "hover:bg-muted/40",
                  )}
                >
                  <td className="max-w-[280px] px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          approved ? "bg-success" : "bg-warning",
                        )}
                        aria-hidden="true"
                      />
                      <p
                        className={cn(
                          "line-clamp-2 text-[13px] leading-relaxed",
                          isSelected ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {mapping.question}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-[13px] font-medium text-foreground">
                        {subjectLabel(mapping.subject)}
                      </span>
                      <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
                        <BookMarked className="size-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{mapping.unit}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <QuestionTag className={BLOOM_TONE[mapping.suggestedBloom]}>
                      {bloomLevelLabel(mapping.suggestedBloom)}
                    </QuestionTag>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="w-24">
                      <span className={cn("text-[13px] font-semibold tabular-nums", confidenceTone(mapping.confidence))}>
                        {mapping.confidence}%
                      </span>
                      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                        <span
                          className={cn("block h-full rounded-full", confidenceBar(mapping.confidence))}
                          style={{ width: `${mapping.confidence}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <QuestionTag tone={MAPPING_STATUS_TONE[mapping.status]} dot>
                      {mappingStatusLabel(mapping.status)}
                    </QuestionTag>
                  </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-0.5">
                        <ActionButton
                          icon={Eye}
                          label="View"
                          onClick={(event) => {
                            event.stopPropagation()
                            onView(mapping.id)
                          }}
                        />
                        <ActionButton
                          icon={CheckCircle2}
                          label="Approve"
                          onClick={(event) => {
                            event.stopPropagation()
                            onApprove(mapping.id)
                          }}
                        />
                        <ActionButton
                          icon={Pencil}
                          label="Edit"
                          onClick={(event) => {
                            event.stopPropagation()
                            onEdit(mapping.id)
                          }}
                        />
                        <ActionButton
                          icon={XCircle}
                          label="Reject"
                          destructive
                          onClick={(event) => {
                            event.stopPropagation()
                            onReject(mapping.id)
                          }}
                        />
                        {onAiReview && mapping.aiSuggestedBloom && (
                          <ActionButton
                            icon={Sparkles}
                          label="AI Review"
                          onClick={(event) => {
                            event.stopPropagation()
                            onAiReview(mapping)
                          }}
                          />
                        )}
                      </div>
                    </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
