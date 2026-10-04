import type { ReactNode } from "react"
import { motion } from "framer-motion"
import { Layers, ListChecks, PieChart, Target, BarChart3, Grid } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  BLOOM_LEVEL_OPTIONS,
  bloomLevelLabel,
  type BloomLevel,
  type Difficulty,
} from "@/lib/question-bank"
import { BLOOM_BAR } from "@/lib/bloom-mapping"
import type { ObeReport } from "@/lib/obe-reports"

const DIFFICULTY_FILL: Record<Difficulty, string> = {
  easy: "bg-success",
  medium: "bg-warning",
  hard: "bg-destructive",
}

const DIFFICULTY_HEX: Record<Difficulty, string> = {
  easy: "#22c55e",
  medium: "#f59e0b",
  hard: "#ef4444",
}

function ReportChartCard({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: LucideIcon
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-base font-semibold tracking-tight text-foreground">{title}</h3>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <div className="mt-5 flex-1">{children}</div>
    </div>
  )
}

export function BloomCoverageChart({ report }: { report: ObeReport }) {
  return (
    <ReportChartCard
      icon={Layers}
      title="Bloom Distribution"
      subtitle={report.totalMarks > 0 ? `Marks-based distribution across ${report.bloomDistribution.filter(b => b.marks > 0).length} of 6 levels.` : "No marks data available."}
    >
      <div className="flex flex-col gap-3.5">
        {BLOOM_LEVEL_OPTIONS.map((option) => {
          const level = option.value as BloomLevel
          const bloomData = report.bloomDistribution.find(b => b.level === level)
          const marks = bloomData?.marks ?? 0
          const count = bloomData?.questionCount ?? 0
          const percent = bloomData?.percentage ?? 0
          return (
            <div key={level}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium capitalize text-foreground">
                  {bloomLevelLabel(level)}
                </span>
                <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                  {marks > 0 ? `${marks} marks (${count} q, ${percent}%)` : `${count} questions`}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <motion.span
                  className={cn("block h-full rounded-full", BLOOM_BAR[level])}
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </ReportChartCard>
  )
}

export function CoMappingChart({ report }: { report: ObeReport }) {
  return (
    <ReportChartCard
      icon={Target}
      title="CO Coverage"
      subtitle={report.totalMarks > 0 ? `Marks-based coverage across ${report.coCoverage.filter(c => c.marks > 0).length} COs.` : "No marks data available."}
    >
      <div className="flex flex-col gap-3.5">
        {report.coCoverage.map((co) => (
          <div key={co.co}>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex min-w-0 items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-primary/10 text-[11px] font-bold text-primary">
                  {co.co.slice(2)}
                </span>
                <span className="truncate text-[12px] text-muted-foreground">{co.title}</span>
              </span>
              <span className="shrink-0 text-[11px] font-semibold tabular-nums text-foreground">
                {co.marks > 0 ? `${co.marks} marks (${co.percentage}%)` : `${co.questionCount} questions`}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <motion.span
                className="block h-full rounded-full bg-gradient-to-r from-primary to-success"
                initial={{ width: 0 }}
                animate={{ width: `${co.percentage}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </div>
        ))}
      </div>
    </ReportChartCard>
  )
}

export function UnitDistributionChart({ report }: { report: ObeReport }) {
  const units = report.unitDistribution.filter(u => u.marks > 0 || u.questionCount > 0)
  return (
    <ReportChartCard
      icon={BarChart3}
      title="Unit Distribution"
      subtitle={report.totalMarks > 0 ? `Marks-based distribution across ${units.length} units.` : "No marks data available."}
    >
      <div className="flex flex-col gap-3.5">
        {units.map((unit) => (
          <div key={unit.unit}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-foreground">{unit.unit}</span>
              <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                {unit.marks > 0 ? `${unit.marks} marks (${unit.questionCount} q, ${unit.percentage}%)` : `${unit.questionCount} questions`}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <motion.span
                className="block h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${unit.percentage}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </div>
        ))}
        {units.length === 0 && (
          <div className="text-center text-sm text-muted-foreground py-4">
            No unit data available
          </div>
        )}
      </div>
    </ReportChartCard>
  )
}

export function CoBloomMatrix({ report }: { report: ObeReport }) {
  const cos = [...new Set(report.coBloomMatrix.map(m => m.co))].sort((a, b) => {
    if (a === "Unmapped") return 1
    if (b === "Unmapped") return -1
    const aNum = parseInt(a.replace("CO", ""), 10)
    const bNum = parseInt(b.replace("CO", ""), 10)
    return aNum - bNum
  })
  const blooms = BLOOM_LEVEL_OPTIONS.map(o => o.value as BloomLevel)

  if (cos.length === 0) {
    return (
      <ReportChartCard
        icon={Grid}
        title="CO × Bloom Matrix"
        subtitle="No data available for matrix."
      >
        <div className="text-center text-sm text-muted-foreground py-8">
          No CO/Bloom data available
        </div>
      </ReportChartCard>
    )
  }

  const getCellMarks = (co: string, bloom: BloomLevel) => {
    const cell = report.coBloomMatrix.find(m => m.co === co && m.bloom === bloom)
    return cell?.marks ?? 0
  }

  const getRowTotal = (co: string) => {
    return blooms.reduce((sum, b) => sum + getCellMarks(co, b), 0)
  }

  const getColTotal = (bloom: BloomLevel) => {
    return cos.reduce((sum, c) => sum + getCellMarks(c, bloom), 0)
  }

  const grandTotal = cos.reduce((sum, c) => sum + getRowTotal(c), 0)

  return (
    <ReportChartCard
      icon={Grid}
      title="CO × Bloom Matrix (Marks)"
      subtitle={`Marks distribution across ${cos.length} COs × ${blooms.length} Bloom levels. Total: ${grandTotal} marks.`}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="p-2 text-left font-medium text-foreground sticky left-0 bg-card z-10">CO \ Bloom</th>
              {blooms.map((bloom) => (
                <th key={bloom} className="p-2 text-center font-medium text-foreground">
                  {bloomLevelLabel(bloom)}
                </th>
              ))}
              <th className="p-2 text-right font-medium text-foreground">Total</th>
            </tr>
          </thead>
          <tbody>
            {cos.map((co) => (
              <tr key={co} className="border-b border-border/50">
                <td className="p-2 font-medium text-foreground sticky left-0 bg-card z-10">{co}</td>
                {blooms.map((bloom) => {
                  const marks = getCellMarks(co, bloom)
                  const intensity = grandTotal > 0 ? Math.min(100, Math.round((marks / grandTotal) * 200)) : 0
                  return (
                    <td key={bloom} className="p-2 text-center tabular-nums">
                      <span className={cn(
                        "inline-block px-2 py-1 rounded text-[11px] font-mono",
                        marks > 0 ? "bg-primary/10 text-primary" : "text-muted-foreground/50"
                      )} style={{ backgroundColor: marks > 0 ? `hsl(var(--primary) / ${0.05 + intensity * 0.001})` : undefined }}>
                        {marks > 0 ? marks : "—"}
                      </span>
                    </td>
                  )
                })}
                <td className="p-2 text-right font-medium text-foreground">{getRowTotal(co)}</td>
              </tr>
            ))}
            <tr className="bg-muted/50 font-bold">
              <td className="p-2 text-foreground">Total</td>
              {blooms.map((bloom) => (
                <td key={bloom} className="p-2 text-center text-foreground">{getColTotal(bloom)}</td>
              ))}
              <td className="p-2 text-right text-foreground">{grandTotal}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </ReportChartCard>
  )
}

export function DifficultyDistributionChart({ report }: { report: ObeReport }) {
  let running = 0
  const segments = report.difficultyDistribution.map((option) => {
    const percent = option.percentage
    const from = running
    running += percent
    return { ...option, percent, from }
  })
  const gradient = segments
    .map(
      (segment) =>
        `${DIFFICULTY_HEX[segment.level as Difficulty]} ${segment.from}% ${segment.from + segment.percent}%`,
    )
    .join(", ")

  return (
    <ReportChartCard
      icon={PieChart}
      title="Difficulty Distribution"
      subtitle="Projected mix of easy, medium and hard questions."
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
        <div
          className="relative grid size-28 shrink-0 place-items-center rounded-full"
          style={{ background: `conic-gradient(${gradient})` }}
          aria-hidden="true"
        >
          <span className="absolute inset-2.5 grid place-items-center rounded-full bg-card">
            <span className="text-center">
              <span className="block text-xl font-bold tabular-nums tracking-tight text-foreground">
                {report.totalQuestions}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                questions
              </span>
            </span>
          </span>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-40">
          {report.difficultyDistribution.map((option) => {
            const percent = option.percentage
            return (
              <div key={option.level} className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[12px] font-medium capitalize text-foreground">
                  <span className={cn("size-2.5 rounded-full", DIFFICULTY_FILL[option.level])} aria-hidden="true" />
                  {option.label}
                </span>
                <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                  {percent}%
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </ReportChartCard>
  )
}

export function QuestionTypeChart({ report }: { report: ObeReport }) {
  return (
    <ReportChartCard
      icon={ListChecks}
      title="Question Types"
      subtitle="Breakdown of question formats in the repository."
    >
      <div className="flex flex-col gap-3.5">
        {report.questionTypes.map((slice) => (
          <div key={slice.value}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-foreground">{slice.label}</span>
              <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                {slice.count} · {slice.percent}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <motion.span
                className="block h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${slice.percent}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </div>
        ))}
      </div>
    </ReportChartCard>
  )
}