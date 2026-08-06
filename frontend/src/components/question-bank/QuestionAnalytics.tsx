import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import {
  BarChart3,
  BookOpenCheck,
  Database,
  FilePlus2,
  Layers,
  TrendingUp,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  BLOOM_LEVEL_OPTIONS,
  BLOOM_TONE,
  DIFFICULTY_OPTIONS,
  DIFFICULTY_TONE,
  SUBJECTS,
  type BloomLevel,
  type Difficulty,
  type Question,
} from "@/lib/question-bank"

function StatCard({
  icon: Icon,
  label,
  value,
  children,
}: {
  icon: LucideIcon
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

function SegmentedBar({
  segments,
  className,
}: {
  segments: { value: number; className: string }[]
  className?: string
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  if (total === 0) {
    return (
      <div
        className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}
        aria-hidden="true"
      />
    )
  }
  return (
    <div className={cn("flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full", className)}>
      {segments.map((segment, index) => (
        <span
          key={index}
          className={cn("h-full min-w-[2px] rounded-full", segment.className)}
          style={{ width: `${(segment.value / total) * 100}%` }}
        />
      ))}
    </div>
  )
}

export function QuestionAnalytics({ questions }: { questions: Question[] }) {
  const total = questions.length

  const bloomCounts = BLOOM_LEVEL_OPTIONS.reduce<Record<string, number>>((acc, option) => {
    acc[option.value] = questions.filter((q) => q.bloomLevel === option.value).length
    return acc
  }, {})
  const bloomUsed = BLOOM_LEVEL_OPTIONS.filter((option) => bloomCounts[option.value] > 0).length

  const difficultyCounts = DIFFICULTY_OPTIONS.reduce<Record<string, number>>((acc, option) => {
    acc[option.value] = questions.filter((q) => q.difficulty === option.value).length
    return acc
  }, {})
  const difficultyUsed = DIFFICULTY_OPTIONS.filter(
    (option) => difficultyCounts[option.value] > 0,
  ).length

  const unitsCovered = new Set(questions.map((q) => `${q.subject} · ${q.unit}`))
  const totalUnits = SUBJECTS.reduce((sum, subject) => sum + subject.units.length, 0)

  const mostUsed = questions.reduce<Question | null>(
    (best, question) => (best === null || question.usageCount > best.usageCount ? question : best),
    null,
  )

  const recentlyImported = questions.filter((question) =>
    question.recentEdits.some((entry) => entry.action.toLowerCase().includes("import")),
  ).length

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
      <StatCard icon={Database} label="Total Questions" value={total} />

      <StatCard icon={Layers} label="Bloom Coverage" value={`${bloomUsed}/${BLOOM_LEVEL_OPTIONS.length}`}>
        <SegmentedBar
          segments={BLOOM_LEVEL_OPTIONS.map((option) => ({
            value: bloomCounts[option.value],
            className: BLOOM_TONE[option.value as BloomLevel],
          }))}
        />
      </StatCard>

      <StatCard icon={BarChart3} label="Difficulty Mix" value={`${difficultyUsed}/${DIFFICULTY_OPTIONS.length}`}>
        <SegmentedBar
          segments={DIFFICULTY_OPTIONS.map((option) => ({
            value: difficultyCounts[option.value],
            className: DIFFICULTY_TONE[option.value as Difficulty],
          }))}
        />
      </StatCard>

      <StatCard icon={BookOpenCheck} label="Units Covered" value={`${unitsCovered.size}/${totalUnits}`}>
        <SegmentedBar
          segments={[
            { value: unitsCovered.size, className: "bg-primary" },
            { value: Math.max(0, totalUnits - unitsCovered.size), className: "bg-muted" },
          ]}
        />
      </StatCard>

      <StatCard icon={FilePlus2} label="Recently Imported" value={recentlyImported}>
        <p className="line-clamp-1 text-[11px] leading-relaxed text-muted-foreground">
          {recentlyImported > 0
            ? "from uploaded question files"
            : "no imports this session"}
        </p>
      </StatCard>

      <StatCard icon={TrendingUp} label="Most Used Question" value={mostUsed ? mostUsed.usageCount : "—"}>
        {mostUsed ? (
          <p className="line-clamp-1 text-[11px] leading-relaxed text-muted-foreground">
            {mostUsed.text}
          </p>
        ) : null}
      </StatCard>
    </div>
  )
}
