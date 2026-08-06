import { cn } from "@/lib/utils"
import { QuestionTag } from "@/components/question-bank/QuestionTag"
import { statusLabel, type QuestionStatus } from "@/lib/question-bank"

const STATUS_TONE: Record<QuestionStatus, "neutral" | "success" | "warning"> = {
  ready: "success",
  draft: "warning",
  archived: "neutral",
}

export function QuestionStatusBadge({ status }: { status: QuestionStatus }) {
  return (
    <QuestionTag tone={STATUS_TONE[status]} dot className={cn(status === "archived" && "opacity-80")}>
      {statusLabel(status)}
    </QuestionTag>
  )
}
