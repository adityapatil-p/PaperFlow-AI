import { useMemo } from "react"
import { AlertCircle, CheckCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { type UnitDistribution } from "@/lib/blueprint"
import { getSubjectById } from "@/lib/academic-subjects"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function UnitDistributionEditor({
  subjectId,
  subjectUnits,
  distribution,
  onChange,
  enabled,
  onToggleEnabled,
  totalMarks,
  locked,
}: {
  subjectId: string | undefined
  subjectUnits?: string[]
  distribution: UnitDistribution[]
  onChange: (distribution: UnitDistribution[]) => void
  enabled: boolean
  onToggleEnabled: (enabled: boolean) => void
  totalMarks: number
  locked: boolean
}) {
  const subject = subjectId ? getSubjectById(subjectId) : undefined
  const units = subjectUnits ?? subject?.units ?? []
  const hasSubject = Boolean(subjectId)

  const currentTotal = useMemo(
    () => distribution.reduce((sum, d) => sum + d.marks, 0),
    [distribution],
  )

  const isValid = currentTotal === totalMarks

  function handleMarksChange(unitId: string, value: string) {
    if (locked) return
    const num = Math.max(0, parseInt(value) || 0)
    onChange(
      distribution.map((d) =>
        d.unitId === unitId ? { ...d, marks: num } : d,
      ),
    )
  }

  function handleEnableAll() {
    if (locked || units.length === 0) return
    // Auto-distribute evenly
    const perUnit = Math.floor(totalMarks / units.length)
    const remainder = totalMarks % units.length
    const newDist: UnitDistribution[] = units.map((unit, idx) => ({
      unitId: unit,
      unitLabel: unit,
      marks: perUnit + (idx < remainder ? 1 : 0),
    }))
    onChange(newDist)
  }

  if (!hasSubject) {
    return (
      <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-lg font-semibold">Unit Distribution</h3>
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
        <p className="text-sm text-muted-foreground">Select a subject to configure unit distribution.</p>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="text-lg font-semibold">Unit Distribution</h3>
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
        {enabled && !isValid && (
          <AlertCircle className="size-4 text-warning" />
        )}
        {enabled && isValid && (
          <CheckCircle className="size-4 text-success" />
        )}
        {enabled && (
          <Button variant="outline" size="sm" onClick={handleEnableAll} disabled={locked}>
            Auto-distribute
          </Button>
        )}
      </div>

      {enabled ? (
        units.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {units.map((unit) => {
              const existing = distribution.find((d) => d.unitLabel === unit)
              return (
                <div
                  key={unit}
                  className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background"
                >
                  <span className="text-sm font-medium w-24">{unit}</span>
                  <Input
                    type="number"
                    min={0}
                    value={existing?.marks ?? 0}
                    onChange={(e) => handleMarksChange(unit, e.target.value)}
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
            No units are configured for this workspace subject.
          </p>
        )
      ) : (
        <p className="text-sm text-muted-foreground">
          Enable to assign marks to each unit. Total must equal {totalMarks} marks.
        </p>
      )}
    </section>
  )
}