import { CalendarRange, FileDown, Printer } from "lucide-react"

import { Button } from "@/components/ui/button"

export function ObeReportsToolbar({
  timeframe,
  exporting,
  onExport,
  onPrint,
}: {
  timeframe: string
  exporting: boolean
  onExport: () => void
  onPrint: () => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-clay-sm">
        <CalendarRange className="size-3.5" aria-hidden="true" />
        {timeframe}
      </span>

      <div className="ml-auto flex flex-wrap items-center gap-2.5">
        <Button variant="outline" onClick={onPrint}>
          <Printer className="size-4" aria-hidden="true" />
          Print
        </Button>
        <Button onClick={onExport} disabled={exporting} className="shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/35">
          <FileDown className="size-4" aria-hidden="true" />
          {exporting ? "Exporting…" : "Export Report"}
        </Button>
      </div>
    </div>
  )
}
