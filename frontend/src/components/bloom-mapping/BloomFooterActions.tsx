import { CheckCircle2, FilePlus2, Save } from "lucide-react"

import { Button } from "@/components/ui/button"

export function BloomFooterActions({
  approvedCount,
  total,
  saveLabel,
  onApproveAll,
  onSave,
  onGenerateBlueprint,
}: {
  approvedCount: number
  total: number
  saveLabel: string
  onApproveAll: () => void
  onSave: () => void
  onGenerateBlueprint: () => void
}) {
  const percent = total > 0 ? Math.round((approvedCount / total) * 100) : 0
  const allApproved = approvedCount === total && total > 0

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-clay-sm lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-tight text-foreground">
          {approvedCount} of {total} mappings approved
        </p>
        <div className="mt-2 flex items-center gap-3">
          <div className="h-1.5 w-40 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <span
              className="block h-full rounded-full bg-success transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="text-[11px] tabular-nums text-muted-foreground">{percent}%</span>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
        <Button type="button" variant="outline" onClick={onApproveAll} disabled={allApproved}>
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Approve All
        </Button>
        <Button type="button" variant="secondary" onClick={onSave}>
          <Save className="size-4" aria-hidden="true" />
          {saveLabel}
        </Button>
        <Button type="button" onClick={onGenerateBlueprint} disabled={!allApproved}>
          <FilePlus2 className="size-4" aria-hidden="true" />
          Generate Blueprint
        </Button>
      </div>
    </div>
  )
}
