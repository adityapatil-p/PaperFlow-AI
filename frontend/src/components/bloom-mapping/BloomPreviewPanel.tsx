import { useEffect, useState } from "react"
import { BookOpenCheck, CheckCircle2, Sparkles, XCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { BLOOM_TONE, bloomLevelLabel, subjectLabel } from "@/lib/question-bank"
import { confidenceBar, confidenceTone } from "@/lib/bloom-mapping"
import type { BloomMapping } from "@/lib/bloom-mapping"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { QuestionTag } from "@/components/question-bank/QuestionTag"

export function BloomPreviewPanel({
  mapping,
  onApprove,
  onReject,
  onNotesChange,
}: {
  mapping: BloomMapping | null
  onApprove: (id: string) => void
  onReject: (id: string) => void
  onNotesChange: (id: string, notes: string) => void
}) {
  const [notes, setNotes] = useState("")

  useEffect(() => {
    setNotes(mapping?.teacherNotes ?? "")
  }, [mapping?.id, mapping?.teacherNotes])

  if (!mapping) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
        <Sparkles className="size-6 text-muted-foreground/60" aria-hidden="true" />
        <p className="mt-4 text-sm font-medium text-foreground">Select a mapping</p>
        <p className="mt-1 max-w-[240px] text-[12px] leading-relaxed text-muted-foreground">
          Choose a row to preview its detected verbs, reasoning and learning outcome.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            Preview
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">{mapping.id}</p>
        </div>
        <QuestionTag tone={mapping.status === "approved" ? "success" : "warning"} dot>
          {mapping.status === "approved" ? "Approved" : "Not approved"}
        </QuestionTag>
      </div>

      <div>
        <p className="text-[15px] font-medium leading-relaxed tracking-tight text-foreground">
          {mapping.question}
        </p>
        <p className="mt-2 text-[12px] text-muted-foreground">
          {subjectLabel(mapping.subject)} · {mapping.unit}
        </p>
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Detected verbs
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {mapping.detectedVerbs.length > 0 ? (
            mapping.detectedVerbs.map((verb) => (
              <QuestionTag key={verb}>{verb}</QuestionTag>
            ))
          ) : (
            <span className="text-[12px] text-muted-foreground">No strong verbs detected</span>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
        <div className="flex items-center justify-between gap-3">
          <QuestionTag className={BLOOM_TONE[mapping.suggestedBloom]}>
            {bloomLevelLabel(mapping.suggestedBloom)}
          </QuestionTag>
          <span className={cn("text-[13px] font-semibold tabular-nums", confidenceTone(mapping.confidence))}>
            {mapping.confidence}% confidence
          </span>
        </div>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <span
            className={cn("block h-full rounded-full", confidenceBar(mapping.confidence))}
            style={{ width: `${mapping.confidence}%` }}
          />
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">{mapping.reason}</p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-primary/[0.03] px-4 py-3">
        <BookOpenCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-[12px] leading-relaxed text-muted-foreground">
          {mapping.learningOutcome}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`notes-${mapping.id}`} className="text-[13px] font-medium text-foreground">
          Teacher Notes
        </label>
        <Textarea
          id={`notes-${mapping.id}`}
          value={notes}
          onChange={(event) => {
            setNotes(event.target.value)
            onNotesChange(mapping.id, event.target.value)
          }}
          placeholder="Add context for reviewers…"
          className="min-h-20 resize-none"
        />
      </div>

      <div className="mt-auto flex gap-2.5">
        <Button
          type="button"
          variant="outline"
          className="flex-1 border-destructive/25 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onReject(mapping.id)}
        >
          <XCircle className="size-4" aria-hidden="true" />
          Reject
        </Button>
        <Button
          type="button"
          className="flex-1"
          onClick={() => onApprove(mapping.id)}
          disabled={mapping.status === "approved"}
        >
          <CheckCircle2 className="size-4" aria-hidden="true" />
          {mapping.status === "approved" ? "Approved" : "Approve"}
        </Button>
      </div>
    </div>
  )
}
