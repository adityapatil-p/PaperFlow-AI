import { useMemo } from "react"
import { AlertCircle, CheckCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { type CoDistribution } from "@/lib/blueprint"
import { getCourseOutcomes } from "@/lib/academic-subjects"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function CoDistributionEditor({
  subjectId,
  courseOutcomes,
  distribution,
  onChange,
  enabled,
  onToggleEnabled,
  totalMarks,
  locked,
}: {
  subjectId: string | undefined
  courseOutcomes?: Array<{ code: string; description: string }>
  distribution: CoDistribution[]
  onChange: (distribution: CoDistribution[]) => void
  enabled: boolean
  onToggleEnabled: (enabled: boolean) => void
  totalMarks: number
  locked: boolean
}) {
  const cos = courseOutcomes ?? (subjectId ? getCourseOutcomes(subjectId) : [])
  const currentTotal = useMemo(
    () => distribution.reduce((sum, d) => sum + d.marks, 0),
    [distribution],
  )
  const isValid = currentTotal === totalMarks

  function handleMarksChange(coCode: string, value: string) {
    if (locked) return
    const num = Math.max(0, parseInt(value) || 0)
    onChange(
      distribution.map((d) =>
        d.coCode === coCode ? { ...d, marks: num } : d,
      ),
    )
  }

  function handleEnableAll() {
    if (locked) return
    if (cos.length === 0) return
    const perCo = Math.floor(totalMarks / cos.length)
    const remainder = totalMarks % cos.length
    const newDist: CoDistribution[] = cos.map((co, idx) => ({
      coCode: co.code,
      coDescription: co.description,
      marks: perCo + (idx < remainder ? 1 : 0),
    }))
    onChange(newDist)
  }

  if (cos.length === 0) {
    return (
      <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-lg font-semibold">Course Outcome Distribution</h3>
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
        <p className="text-sm text-muted-foreground">
          Course Outcome distribution is unavailable for this subject.
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="text-lg font-semibold">Course Outcome Distribution</h3>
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
          {cos.map((co) => {
            const existing = distribution.find((d) => d.coCode === co.code)
            return (
              <div
                key={co.code}
                className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background"
              >
                <div className="w-40">
                  <span className="text-sm font-medium">{co.code}</span>
                  <span className="text-xs text-muted-foreground truncate block">{co.description}</span>
                </div>
                <Input
                  type="number"
                  min={0}
                  value={existing?.marks ?? 0}
                  onChange={(e) => handleMarksChange(co.code, e.target.value)}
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
          Enable to assign marks to each Course Outcome. Total must equal {totalMarks} marks.
        </p>
      )}
    </section>
  )
}