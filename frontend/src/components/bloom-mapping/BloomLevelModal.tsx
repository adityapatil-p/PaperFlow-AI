import { useEffect, useState } from "react"
import { Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"
import { BLOOM_LEVEL_OPTIONS, BLOOM_TONE, bloomLevelLabel, type BloomLevel } from "@/lib/question-bank"
import {
  buildMappingReason,
  confidenceBar,
  confidenceFor,
  confidenceTone,
  type BloomMapping,
} from "@/lib/bloom-mapping"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { Select } from "@/components/ui/select"
import { FormField } from "@/components/workspace/create-workspace/FormField"
import { QuestionTag } from "@/components/question-bank/QuestionTag"

export function BloomLevelModal({
  open,
  onOpenChange,
  mapping,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  mapping: BloomMapping | null
  onSave: (mapping: BloomMapping) => void
}) {
  const [level, setLevel] = useState<BloomLevel>("understand")

  useEffect(() => {
    if (open && mapping) setLevel(mapping.suggestedBloom)
  }, [open, mapping])

  const confidence = mapping ? confidenceFor(mapping.question, level) : 0
  const reason = mapping ? buildMappingReason(level, mapping.detectedVerbs) : ""

  function handleSave() {
    if (!mapping) return
    onSave({
      ...mapping,
      suggestedBloom: level,
      confidence,
      reason,
      status: "pending",
    })
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Edit Bloom Mapping"
      description={mapping ? `Adjust the classification for question ${mapping.id}.` : undefined}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSave}>
            Save Mapping
          </Button>
        </>
      }
    >
      {mapping ? (
        <div className="flex flex-col gap-5">
          <div className="rounded-xl border border-border/70 bg-muted/30 px-4 py-3">
            <p className="text-[13px] font-medium leading-relaxed text-foreground">
              {mapping.question}
            </p>
          </div>

          <FormField label="Bloom Level" htmlFor="bloom-level" hint="Pick the closest cognitive level.">
            <Select
              id="bloom-level"
              value={level}
              onValueChange={(value) => setLevel(value as BloomLevel)}
              options={BLOOM_LEVEL_OPTIONS}
            />
          </FormField>

          <div className="flex items-center justify-between gap-3">
            <QuestionTag className={BLOOM_TONE[level]}>
              {bloomLevelLabel(level)}
            </QuestionTag>
            <span className={cn("text-sm font-semibold tabular-nums", confidenceTone(confidence))}>
              {confidence}% confidence
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <span
              className={cn("block h-full rounded-full", confidenceBar(confidence))}
              style={{ width: `${confidence}%` }}
            />
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-primary/[0.03] px-4 py-3">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <p className="text-[12px] leading-relaxed text-muted-foreground">{reason}</p>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
