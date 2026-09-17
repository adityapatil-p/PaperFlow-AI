import { FileText, Lock, SlidersHorizontal } from "lucide-react"

import { PAPER_PATTERN_OPTIONS } from "@/lib/paper-pattern"
import { Select } from "@/components/ui/select"
import { FormField } from "@/components/workspace/create-workspace/FormField"

export function BlueprintControls({
  patternValue,
  locked,
  onPatternChange,
}: {
  patternValue: string
  locked: boolean
  onPatternChange: (pattern: string) => void
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Paper Pattern
            {locked && (
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
                <Lock className="size-2.5" aria-hidden="true" />
                Locked
              </span>
            )}
          </h2>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
            {locked
              ? "Blueprint is locked. Click Edit Blueprint in the footer to change the pattern."
              : "Select a university paper pattern. The blueprint is derived automatically."}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-1">
        <FormField label="Paper Pattern" htmlFor="bp-pattern" hint="University and marks configuration.">
          <Select
            id="bp-pattern"
            aria-label="Paper Pattern"
            icon={FileText}
            value={patternValue}
            onValueChange={onPatternChange}
            options={PAPER_PATTERN_OPTIONS.map((option) => ({
              value: option.value,
              label: option.label,
            }))}
            disabled={locked}
          />
        </FormField>
      </div>
    </section>
  )
}
