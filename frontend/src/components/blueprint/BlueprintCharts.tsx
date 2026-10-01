import { motion } from "framer-motion"
import { BarChart3, PieChart, Info } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  BLOOM_LEVEL_OPTIONS,
  DIFFICULTY_OPTIONS,
  bloomLevelLabel,
  type BloomLevel,
  type Difficulty,
} from "@/lib/question-bank"
import { BLOOM_BAR } from "@/lib/bloom-mapping"
import type { Blueprint } from "@/lib/blueprint"

const DIFFICULTY_FILL: Record<Difficulty, string> = {
  easy: "bg-success",
  medium: "bg-warning",
  hard: "bg-destructive",
}

function computeBloomMix(blueprint: Blueprint): Record<BloomLevel, number> {
  const acc: Record<BloomLevel, number> = { remember: 0, understand: 0, apply: 0, analyze: 0, evaluate: 0, create: 0 }
  for (const group of blueprint.questionGroups) {
    for (const q of group.questions) {
      for (const sq of q.subQuestions) {
        if (sq.bloomLevel) acc[sq.bloomLevel] += sq.marks
      }
    }
  }
  const total = Object.values(acc).reduce((s, v) => s + v, 0) || 1
  const result: Record<BloomLevel, number> = {} as Record<BloomLevel, number>
  for (const [k, v] of Object.entries(acc)) {
    result[k as BloomLevel] = Math.round((v / total) * 100)
  }
  return result
}

function computeDifficultyMix(blueprint: Blueprint): Record<Difficulty, number> {
  const acc: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 }
  for (const group of blueprint.questionGroups) {
    for (const q of group.questions) {
      for (const sq of q.subQuestions) {
        if (sq.difficulty) acc[sq.difficulty] += sq.marks
      }
    }
  }
  const total = Object.values(acc).reduce((s, v) => s + v, 0) || 1
  const result: Record<Difficulty, number> = {} as Record<Difficulty, number>
  for (const [k, v] of Object.entries(acc)) {
    result[k as Difficulty] = Math.round((v / total) * 100)
  }
  return result
}

function ChartCard({
  icon: Icon,
  title,
  subtitle,
  rows,
  pending,
}: {
  icon: typeof BarChart3
  title: string
  subtitle: string
  rows: { key: string; label: string; percent: number; fill: string }[]
  pending?: boolean
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-base font-semibold tracking-tight text-foreground">{title}</h3>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      {pending ? (
        <div className="mt-5 flex items-center gap-3 p-4 rounded-xl bg-muted/50">
          <Info className="size-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Pending — requires Question Bank data for actual availability analysis.
          </p>
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-3.5">
          {rows.map((row) => (
            <div key={row.key}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium capitalize text-foreground">
                  {row.label}
                </span>
                <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                  {row.percent}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <motion.span
                  className={cn("block h-full rounded-full", row.fill)}
                  initial={{ width: 0 }}
                  animate={{ width: `${row.percent}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function BlueprintCharts({ blueprint }: { blueprint: Blueprint }) {
  const bloomMix = computeBloomMix(blueprint)
  const difficultyMix = computeDifficultyMix(blueprint)

  const bloomRows = BLOOM_LEVEL_OPTIONS.map((option) => ({
    key: option.value,
    label: bloomLevelLabel(option.value),
    percent: bloomMix[option.value as BloomLevel] ?? 0,
    fill: BLOOM_BAR[option.value as BloomLevel],
  }))

  const difficultyRows = DIFFICULTY_OPTIONS.map((option) => ({
    key: option.value,
    label: option.label,
    percent: difficultyMix[option.value as Difficulty] ?? 0,
    fill: DIFFICULTY_FILL[option.value as Difficulty],
  }))

  // Difficulty mix is based on default assignments, not actual Question Bank data
  const difficultyPending = true

  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
      <ChartCard
        icon={BarChart3}
        title="Bloom Distribution"
        subtitle="Marks-weighted spread across Bloom's Taxonomy (from blueprint constraints)."
        rows={bloomRows}
      />
      <ChartCard
        icon={PieChart}
        title="Difficulty Mix"
        subtitle="Projected difficulty balance (constraint preference, not actual availability)."
        rows={difficultyRows}
        pending={difficultyPending}
      />
    </div>
  )
}
