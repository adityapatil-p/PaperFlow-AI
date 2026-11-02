import { FileText, Sparkles, AlertCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import type { PaperSet } from "@/lib/generate-paper"
import { Button } from "@/components/ui/button"

const SETS: { value: PaperSet; description: string }[] = [
  { value: "A", description: "Question mix 1" },
  { value: "B", description: "Question mix 2" },
  { value: "C", description: "Question mix 3" },
]

export function PaperSetSelector({
  value,
  onChange,
  status,
  onGenerate,
  hasLockedBlueprint = true,
}: {
  value: PaperSet
  onChange: (set: PaperSet) => void
  status: "idle" | "generating" | "ready" | "error"
  onGenerate: () => void
  hasLockedBlueprint?: boolean
}) {
  const disabled = status === "generating"
  const blueprintDisabled = disabled || !hasLockedBlueprint

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <FileText className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Choose Paper Set
          </h2>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
            Each set draws a different question mix from the question bank.
          </p>
        </div>
      </div>

      {!hasLockedBlueprint && (
        <div className="mt-3 p-3 rounded-lg border border-warning/30 bg-warning/5 flex items-center gap-2 text-sm text-warning">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>No locked blueprint active. <a href="/workspace/blueprint" className="underline hover:underline-offset-1">Create and lock a blueprint</a> for consistent paper structure, or continue with system defaults.</span>
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {SETS.map((set) => {
          const isSelected = set.value === value
          return (
            <button
              key={set.value}
              type="button"
              disabled={blueprintDisabled}
              onClick={() => onChange(set.value)}
              aria-pressed={isSelected}
              className={cn(
                "rounded-xl border p-4 text-left outline-none transition-[transform,border-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
                isSelected
                  ? "border-primary/50 bg-primary/[0.04] ring-1 ring-primary/20"
                  : "border-border hover:-translate-y-0.5 hover:border-border/80 hover:shadow-clay-sm",
              )}
            >
              <span
                className={cn(
                  "inline-flex items-center gap-2 text-sm font-bold tracking-tight",
                  isSelected ? "text-primary" : "text-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-lg text-[13px] font-bold",
                    isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  {set.value}
                </span>
                Set {set.value}
              </span>
              <p className="mt-2 text-[12px] text-muted-foreground">{set.description}</p>
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-border/60 pt-5 sm:flex-row sm:items-center">
        <p className="text-[12px] text-muted-foreground">
          {status === "ready"
            ? "Set changed — regenerate to refresh the preview."
            : !hasLockedBlueprint
            ? "Lock a blueprint for consistent structure, or generate with system defaults."
            : "Select a set and generate the paper."}
        </p>
        <Button type="button" size="lg" onClick={onGenerate} disabled={blueprintDisabled}>
          {disabled ? (
            <>
              <Sparkles className="size-4 animate-pulse" aria-hidden="true" />
              Generating…
            </>
          ) : (
            <>
              <Sparkles className="size-4" aria-hidden="true" />
              {status === "ready" ? "Regenerate Set " : "Generate Set "}
              {value}
            </>
          )}
        </Button>
      </div>
    </section>
  )
}
