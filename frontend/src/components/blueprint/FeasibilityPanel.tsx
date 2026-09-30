import { AlertCircle, CheckCircle, Info } from "lucide-react"

import { type BlueprintFeasibility } from "@/lib/blueprint"
import { cn } from "@/lib/utils"

export function FeasibilityPanel({ feasibility }: { feasibility: BlueprintFeasibility | undefined }) {
  if (!feasibility) {
    return (
      <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
        <h3 className="text-lg font-semibold mb-4">Question Bank Feasibility</h3>
        <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
          <Info className="size-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Feasibility check not available. Build a blueprint first.
          </p>
        </div>
      </section>
    )
  }

  const { items, overall, message } = feasibility

  const OverallIcon = overall === "ok" ? CheckCircle : overall === "insufficient" ? AlertCircle : Info
  const overallColor = overall === "ok" ? "text-success" : overall === "insufficient" ? "text-destructive" : "text-warning"
  const overallBg = overall === "ok" ? "bg-success/10" : overall === "insufficient" ? "bg-destructive/10" : "bg-warning/10"

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
      <h3 className="text-lg font-semibold mb-4">Question Bank Feasibility</h3>

      <div className={cn("mb-4 p-4 rounded-xl", overallBg)}>
        <div className="flex items-center gap-3">
          <OverallIcon className={cn("size-5", overallColor)} />
          <div>
            <p className="font-medium">{overall === "ok" ? "Feasible" : overall === "insufficient" ? "Insufficient Questions" : "Pending"}</p>
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
        </div>
      </div>

      {items.length > 0 && (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div
              key={idx}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border",
                item.status === "ok" ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"
              )}
            >
              {item.status === "ok" ? (
                <CheckCircle className="size-5 text-success" />
              ) : (
                <AlertCircle className="size-5 text-destructive" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{item.requirement}</p>
                <p className="text-xs text-muted-foreground">
                  Required: {item.required} · Available: {item.available}
                </p>
              </div>
              <span className={cn(
                "px-2 py-0.5 rounded text-xs font-medium",
                item.status === "ok" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
              )}>
                {item.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {items.length === 0 && overall !== "warning" && (
        <p className="text-sm text-muted-foreground">
          No distribution constraints enabled; feasibility not checked.
        </p>
      )}
    </section>
  )
}