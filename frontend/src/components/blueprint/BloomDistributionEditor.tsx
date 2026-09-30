import { useMemo } from "react"
import { AlertCircle, CheckCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { type BloomDistribution, type BloomLevel, BLOOM_LEVEL_OPTIONS } from "@/lib/blueprint"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function BloomDistributionEditor({
  distribution,
  onChange,
  enabled,
  onToggleEnabled,
  totalMarks,
  locked,
}: {
  distribution: BloomDistribution[]
  onChange: (distribution: BloomDistribution[]) => void
  enabled: boolean
  onToggleEnabled: (enabled: boolean) => void
  totalMarks: number
  locked: boolean
}) {
  const currentTotal = useMemo(
    () => distribution.reduce((sum, d) => sum + d.marks, 0),
    [distribution],
  )

  const isValid = currentTotal === totalMarks

  function handleMarksChange(bloomLevel: BloomLevel, value: string) {
    if (locked) return
    const num = Math.max(0, parseInt(value) || 0)
    onChange(
      distribution.map((d) =>
        d.bloomLevel === bloomLevel ? { ...d, marks: num } : d,
      ),
    )
  }

  function handleEnableAll() {
    if (locked) return
    const perLevel = Math.floor(totalMarks / BLOOM_LEVEL_OPTIONS.length)
    const remainder = totalMarks % BLOOM_LEVEL_OPTIONS.length
    const newDist: BloomDistribution[] = BLOOM_LEVEL_OPTIONS.map((opt, idx) => ({
      bloomLevel: opt.value as BloomLevel,
      marks: perLevel + (idx < remainder ? 1 : 0),
    }))
    onChange(newDist)
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="text-lg font-semibold">Bloom Distribution</h3>
        <label className="cursor-pointer gap-2 flex items-center">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => onToggleEnabled(e.target.checked)}
            disabled={locked}
            className="size-4"
          />
          Enable
        </label>
      </div>

      <div className="mb-4 flex items-center gap-3">
        <div className={cn(
          "px-3 py-1 rounded-full text-sm font-medium",
          isValid ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
        )}>
          {enabled ? (isValid ? "✓ Total matches" : `⚠ Total ${currentTotal} / ${totalMarks}`) : "Disabled"}
        </div>
        {enabled && !isValid && <AlertCircle className="size-4 text-warning" />}
        {enabled && isValid && <CheckCircle className="size-4 text-success" />}
        {enabled && (
          <Button variant="outline" size="sm" onClick={handleEnableAll} disabled={locked}>
            Auto-distribute
          </Button>
        )}
      </div>

      {enabled ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BLOOM_LEVEL_OPTIONS.map((opt: { value: string; label: string }) => {
            const existing = distribution.find((d) => d.bloomLevel === opt.value)
            return (
              <div
                key={opt.value}
                className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background"
              >
                <span className="text-sm font-medium w-32 capitalize">{opt.label}</span>
                <Input
                  type="number"
                  min={0}
                  value={existing?.marks ?? 0}
                  onChange={(e) => handleMarksChange(opt.value as BloomLevel, e.target.value)}
                  disabled={locked}
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">marks</span>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Enable to assign marks to each Bloom level. Total must equal {totalMarks} marks.
        </p>
      )}
    </section>
  )
}