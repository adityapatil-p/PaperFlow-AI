import { AlertCircle, CheckCircle2, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ObeReport } from "@/lib/obe-reports"

interface DataQualityPanelProps {
  report: ObeReport
}

export function DataQualityPanel({ report }: DataQualityPanelProps) {
  const dq = report.dataQuality
  const total = dq.totalAnalyzed
  const hasIssues = dq.unmappedCO > 0 || dq.unclassifiedBloom > 0 || dq.missingMarks > 0 || dq.missingUnit > 0 || dq.excludedDraftOrUnverified > 0

  const checks = [
    {
      label: "Approved & Verified Questions",
      value: dq.approvedVerified,
      total,
      status: dq.approvedVerified === total && total > 0 ? "good" : total > 0 ? "warning" : "neutral",
      description: "Questions with reviewStatus=Approved and extractionStatus=Verified",
    },
    {
      label: "Excluded (Draft/Unverified)",
      value: dq.excludedDraftOrUnverified,
      total,
      status: dq.excludedDraftOrUnverified > 0 ? "warning" : "good",
      description: "Questions not included in analysis due to review/extraction status",
    },
    {
      label: "Unmapped CO",
      value: dq.unmappedCO,
      total,
      status: dq.unmappedCO > 0 ? "warning" : "good",
      description: "Questions without Course Outcome mapping (courseOutcome=Unmapped)",
    },
    {
      label: "Unclassified Bloom Level",
      value: dq.unclassifiedBloom,
      total,
      status: dq.unclassifiedBloom > 0 ? "warning" : "good",
      description: "Questions with bloomLevel=Unclassified",
    },
    {
      label: "Missing Marks",
      value: dq.missingMarks,
      total,
      status: dq.missingMarks > 0 ? "warning" : "good",
      description: "Questions with missing or zero marks (excluded from marks-based calculations)",
    },
    {
      label: "Missing Unit",
      value: dq.missingUnit,
      total,
      status: dq.missingUnit > 0 ? "warning" : "good",
      description: "Questions without unit assignment",
    },
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "good": return <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
      case "warning": return <AlertCircle className="size-4 text-warning" aria-hidden="true" />
      default: return <Info className="size-4 text-muted-foreground" aria-hidden="true" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "good": return "text-success"
      case "warning": return "text-warning"
      default: return "text-muted-foreground"
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="text-base font-semibold tracking-tight text-foreground flex items-center gap-2">
          <Info className="size-4" aria-hidden="true" />
          Data Quality
        </h3>
        <span className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
          hasIssues ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
        )}>
          {hasIssues ? (
            <>
              <AlertCircle className="size-3" aria-hidden="true" />
              Review Recommended
            </>
          ) : (
            <>
              <CheckCircle2 className="size-3" aria-hidden="true" />
              All Checks Pass
            </>
          )}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {checks.map((check) => (
          <div
            key={check.label}
            className={cn(
              "rounded-xl border p-4 transition-colors",
              check.status === "warning" && "border-warning/30 bg-warning/5",
              check.status === "good" && "border-success/30 bg-success/5",
              check.status === "neutral" && "border-border bg-muted/30"
            )}
          >
            <div className="flex items-start gap-3">
              <span className={cn("shrink-0 mt-0.5", getStatusColor(check.status))}>
                {getStatusIcon(check.status)}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{check.label}</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">{check.description}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className={cn("text-lg font-bold tabular-nums", getStatusColor(check.status))}>
                    {check.value}
                  </span>
                  <span className="text-[11px] text-muted-foreground">of {check.total}</span>
                  {check.total > 0 && (
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden" aria-hidden="true">
                      <span
                        className={cn("block h-full rounded-full", check.status === "warning" ? "bg-warning" : "bg-success")}
                        style={{ width: `${Math.round((check.value / check.total) * 100)}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {hasIssues && (
        <div className="mt-4 rounded-lg border border-warning/30 bg-warning/5 p-4">
          <h4 className="flex items-center gap-2 text-sm font-medium text-warning">
            <AlertCircle className="size-4" aria-hidden="true" />
            Data Quality Recommendations
          </h4>
          <ul className="mt-2 list-disc list-inside space-y-1 text-sm text-muted-foreground">
            {dq.unmappedCO > 0 && <li>Map Course Outcomes for {dq.unmappedCO} question(s) in the Question Bank</li>}
            {dq.unclassifiedBloom > 0 && <li>Classify Bloom levels for {dq.unclassifiedBloom} question(s) using the Bloom Mapping tool</li>}
            {dq.missingMarks > 0 && <li>Assign marks for {dq.missingMarks} question(s) to enable marks-based analysis</li>}
            {dq.missingUnit > 0 && <li>Assign units for {dq.missingUnit} question(s) for unit distribution analysis</li>}
            {dq.excludedDraftOrUnverified > 0 && <li>Review and approve {dq.excludedDraftOrUnverified} draft/unverified question(s) to include them in analysis</li>}
          </ul>
        </div>
      )}
    </div>
  )
}