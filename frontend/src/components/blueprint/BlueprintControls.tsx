import { FileText, Lock, SlidersHorizontal, Target, Sparkles } from "lucide-react"

import { PAPER_PATTERN_OPTIONS } from "@/lib/paper-pattern"
import { TOTAL_MARKS_PRESETS } from "@/lib/blueprint"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/workspace/create-workspace/FormField"
import { cn } from "@/lib/utils"

export function BlueprintControls({
  patternValue,
  totalMarks,
  locked,
  marksError,
  onPatternChange,
  onTotalMarksChange,
  onCustomMarksChange,
  customMode,
  onToggleCustomMode,
}: {
  patternValue: string
  totalMarks: number | null
  locked: boolean
  marksError: string
  onPatternChange: (pattern: string) => void
  onTotalMarksChange: (marks: number) => void
  onCustomMarksChange: (value: string) => void
  customMode: boolean
  onToggleCustomMode: (enabled: boolean) => void
}) {
  const isCustom = totalMarks === null || !TOTAL_MARKS_PRESETS.includes(totalMarks)

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Paper Configuration
            {locked && (
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
                <Lock className="size-2.5" aria-hidden="true" />
                Locked
              </span>
            )}
          </h2>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
            {locked
              ? "Blueprint is locked. Click Edit Blueprint in the footer to make changes."
              : customMode
              ? "Define your paper structure, unit/Bloom/CO distributions."
              : "Set total marks first, then select a paper pattern."}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-5">
        {/* ── Total Marks ── */}
        <FormField
          label="Total Marks"
          htmlFor="bp-total-marks"
          hint="How many marks should this paper carry?"
          error={marksError || undefined}
        >
          <div className="flex flex-wrap gap-2">
            {TOTAL_MARKS_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={locked}
                onClick={() => onTotalMarksChange(preset)}
                className={cn(
                  "inline-flex h-9 min-w-[3rem] items-center justify-center rounded-lg border px-3 text-sm font-medium transition-all",
                  totalMarks === preset
                    ? "border-primary bg-primary/10 text-primary shadow-sm"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  locked && "cursor-not-allowed opacity-50",
                )}
              >
                {preset}
              </button>
            ))}
            <button
              type="button"
              disabled={locked}
              onClick={() => onCustomMarksChange("")}
              className={cn(
                "inline-flex h-9 min-w-[3rem] items-center justify-center rounded-lg border px-3 text-sm font-medium transition-all",
                isCustom
                  ? "border-primary bg-primary/10 text-primary shadow-sm"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
                locked && "cursor-not-allowed opacity-50",
              )}
            >
              Custom
            </button>
          </div>

          {isCustom && (
            <div className="mt-2 flex items-center gap-2">
              <Target className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <Input
                id="bp-total-marks"
                type="number"
                min={1}
                step={1}
                placeholder="Enter total marks"
                value={totalMarks === null ? "" : String(totalMarks)}
                onChange={(e) => onCustomMarksChange(e.target.value)}
                disabled={locked}
                className="max-w-[10rem]"
                aria-label="Custom total marks"
              />
              <span className="text-[13px] text-muted-foreground">marks</span>
            </div>
          )}

          {totalMarks !== null && !isCustom && (
            <p className="mt-1.5 text-[13px] font-medium text-primary">
              Selected: {totalMarks} marks
            </p>
          )}
        </FormField>

        {/* ── Blueprint Mode ── */}
        <FormField label="Blueprint Mode" htmlFor="bp-mode" hint="Choose between preset pattern or custom structure.">
          <div className="flex gap-3">
            <button
              type="button"
              disabled={locked}
              onClick={() => onToggleCustomMode(false)}
              className={cn(
                "flex-1 py-3 px-4 rounded-xl border text-sm font-medium transition-all",
                !customMode
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background hover:border-primary/40",
                locked && "cursor-not-allowed opacity-50",
              )}
            >
              <FileText className="size-4 mr-2 inline" />
              Preset Pattern
            </button>
            <button
              type="button"
              disabled={locked}
              onClick={() => onToggleCustomMode(true)}
              className={cn(
                "flex-1 py-3 px-4 rounded-xl border text-sm font-medium transition-all",
                customMode
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background hover:border-primary/40",
                locked && "cursor-not-allowed opacity-50",
              )}
            >
              <Sparkles className="size-4 mr-2 inline" />
              Custom Structure
            </button>
          </div>
        </FormField>

        {/* ── Paper Pattern (only in preset mode) ── */}
        {!customMode && (
          <FormField label="Paper Pattern" htmlFor="bp-pattern" hint="Paper structure for the selected total marks.">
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
        )}
      </div>
    </section>
  )
}
