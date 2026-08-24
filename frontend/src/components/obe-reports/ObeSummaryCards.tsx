import type { ReactNode } from "react"
import {
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Database,
  Gauge,
  Layers,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { BLOOM_LEVEL_OPTIONS, BLOOM_TONE, type BloomLevel } from "@/lib/question-bank"
import type { ObeReport } from "@/lib/obe-reports"

function StatCard({
  icon: Icon,
  label,
  value,
  children,
}: {
  icon: typeof Database
  label: string
  value: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-clay">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <p className="mt-4 text-2xl font-bold tracking-tight text-foreground">{value}</p>
      <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  )
}

function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
      <span
        className={cn("block h-full rounded-full", className)}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  )
}

export function ObeSummaryCards({ report }: { report: ObeReport }) {
  const bloomSegments = BLOOM_LEVEL_OPTIONS.map((option) => ({
    value: report.bloom[option.value as BloomLevel] ?? 0,
    className: BLOOM_TONE[option.value as BloomLevel],
  }))

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
      <StatCard icon={Database} label="Total Questions" value={report.totalQuestions} />
      <StatCard icon={CheckCircle2} label="Ready to Use" value={report.readyQuestions}>
        <Bar
          value={report.totalQuestions > 0 ? (report.readyQuestions / report.totalQuestions) * 100 : 0}
          className="bg-success"
        />
      </StatCard>
      <StatCard icon={BookOpenCheck} label="Subjects" value={report.subjects} />
      <StatCard icon={Layers} label="Units Covered" value={`${report.unitsCovered}/${report.totalUnits}`}>
        <Bar value={(report.unitsCovered / report.totalUnits) * 100} className="bg-primary" />
      </StatCard>
      <StatCard icon={BarChart3} label="Bloom Coverage" value={`${report.bloomCoverage}/6`}>
        <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
          {bloomSegments.map((segment, index) => (
            <span
              key={index}
              className={cn("h-full min-w-[2px] flex-1 rounded-full", segment.className)}
            />
          ))}
        </div>
      </StatCard>
      <StatCard icon={Gauge} label="Avg Confidence" value={`${report.averageConfidence}%`}>
        <Bar value={report.averageConfidence} className="bg-warning" />
      </StatCard>
    </div>
  )
}
