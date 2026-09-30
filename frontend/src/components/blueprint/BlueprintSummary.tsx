import { type Blueprint } from "@/lib/blueprint"
import { cn } from "@/lib/utils"

export function BlueprintSummary({ blueprint }: { blueprint: Blueprint }) {
  const sections = blueprint.sections ?? []
  const totalQuestions = sections.reduce((sum, s) => sum + s.questionCount, 0)
  const unitCoverage = blueprint.unitDistributionEnabled && blueprint.unitDistribution
    ? blueprint.unitDistribution.filter((d) => d.marks > 0).length
    : 0
  const totalUnits = blueprint.totalUnits

  const bloomEnabled = blueprint.bloomDistributionEnabled
  const coEnabled = blueprint.coDistributionEnabled

  const feasibility = blueprint.feasibility
  const status = feasibility?.overall === "ok" ? "Ready" : feasibility?.overall === "insufficient" ? "Issues" : "Pending"

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
      <h3 className="text-lg font-semibold mb-4">Blueprint Summary</h3>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="p-4 rounded-xl bg-background border">
          <p className="text-xs text-muted-foreground">Subject</p>
          <p className="font-medium truncate">{blueprint.subjectId ?? "—"}</p>
        </div>
        <div className="p-4 rounded-xl bg-background border">
          <p className="text-xs text-muted-foreground">Paper Marks</p>
          <p className="font-medium">{blueprint.totalMarks}</p>
        </div>
        <div className="p-4 rounded-xl bg-background border">
          <p className="text-xs text-muted-foreground">Sections</p>
          <p className="font-medium">{sections.length}</p>
        </div>
        <div className="p-4 rounded-xl bg-background border">
          <p className="text-xs text-muted-foreground">Questions</p>
          <p className="font-medium">{totalQuestions}</p>
        </div>
        <div className="p-4 rounded-xl bg-background border">
          <p className="text-xs text-muted-foreground">Unit Coverage</p>
          <p className="font-medium">{unitCoverage} / {totalUnits}</p>
        </div>
        <div className="p-4 rounded-xl bg-background border">
          <p className="text-xs text-muted-foreground">Bloom Constraint</p>
          <p className="font-medium">{bloomEnabled ? "Enabled" : "Disabled"}</p>
        </div>
        <div className="p-4 rounded-xl bg-background border">
          <p className="text-xs text-muted-foreground">CO Constraint</p>
          <p className="font-medium">{coEnabled ? "Enabled" : "Disabled"}</p>
        </div>
        <div className="p-4 rounded-xl bg-background border">
          <p className="text-xs text-muted-foreground">Feasibility</p>
          <p className={cn("font-medium", feasibility?.overall === "ok" ? "text-success" : feasibility?.overall === "insufficient" ? "text-destructive" : "text-warning")}>
            {status}
          </p>
        </div>
      </div>

      {blueprint.validationErrors.length > 0 && (
        <div className="mt-4 p-3 rounded-xl border border-destructive/30 bg-destructive/5">
          <p className="text-sm font-medium text-destructive">Validation Errors:</p>
          <ul className="mt-1 space-y-1">
            {blueprint.validationErrors.map((err, i) => (
              <li key={i} className="text-xs text-destructive">• {err}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}