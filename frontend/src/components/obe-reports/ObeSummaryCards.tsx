import type { ReactNode } from "react"
import {
  BarChart3,
  CheckCircle2,
  Database,
  Gauge,
  Layers,
  Target,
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
  const bloomCoverage = report.bloomDistribution.filter(b => b.marks > 0).length
  const bloomSegments = BLOOM_LEVEL_OPTIONS.map((option) => ({
    value: report.bloomDistribution.find(b => b.level === option.value)?.percentage ?? 0,
    className: BLOOM_TONE[option.value as BloomLevel],
  }))
  const unitsCovered = report.unitDistribution.filter(u => u.marks > 0).length
  const totalUnits = report.unitDistribution.length

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
      <StatCard icon={Database} label="Total Questions" value={report.totalQuestions} />
      <StatCard icon={CheckCircle2} label="Questions Analyzed" value={report.dataQuality.approvedVerified}>
        <Bar
          value={report.totalQuestions > 0 ? (report.dataQuality.approvedVerified / report.totalQuestions) * 100 : 0}
          className="bg-success"
        />
      </StatCard>
      <StatCard icon={Target} label="COs Covered" value={report.coCoverage.filter(c => c.marks > 0).length} />
      <StatCard icon={Layers} label="Units Covered" value={`${unitsCovered}/${totalUnits || report.unitDistribution.length}`}>
        <Bar value={totalUnits > 0 ? (unitsCovered / totalUnits) * 100 : 0} className="bg-primary" />
      </StatCard>
      <StatCard icon={BarChart3} label="Bloom Levels" value={`${bloomCoverage}/6`}>
        <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
          {bloomSegments.map((segment, index) => (
            <span
              key={index}
              className={cn("h-full min-w-[2px] flex-1 rounded-full", segment.className)}
            />
          ))}
        </div>
      </StatCard>
      <StatCard icon={Gauge} label="Total Marks" value={report.totalMarks} />
    </div>
  )
}