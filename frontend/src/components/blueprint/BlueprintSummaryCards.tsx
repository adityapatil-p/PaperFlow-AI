import type { ReactNode } from "react"
import {
  BookOpenCheck,
  Clock,
  FileText,
  ListChecks,
  Shuffle,
  Sigma,
} from "lucide-react"

function StatCard({
  icon: Icon,
  label,
  value,
  children,
}: {
  icon: typeof Sigma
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

export function BlueprintSummaryCards({
  maximumMarks,
  totalQuestions,
  groups,
  choiceQuestions,
  duration,
  totalUnits,
}: {
  maximumMarks: number
  totalQuestions: number
  groups: number
  choiceQuestions: number
  duration: string
  totalUnits: number
}) {
  // Calculate required vs optional questions
  // In choice groups, only 1 of 2 questions is required (the other is OR alternative)
  // totalQuestions = required + optional (where optional = choiceQuestions)
  const requiredQuestions = totalQuestions - choiceQuestions
  const optionalQuestions = choiceQuestions

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
      <StatCard icon={Sigma} label="Max Marks" value={maximumMarks} />
      <StatCard
        icon={ListChecks}
        label="Required Questions"
        value={requiredQuestions}
      >
        <p className="text-[11px] text-muted-foreground">
          {optionalQuestions > 0 ? `${optionalQuestions} OR alternatives` : "All compulsory"}
        </p>
      </StatCard>
      <StatCard icon={FileText} label="Question Groups" value={groups} />
      <StatCard icon={Shuffle} label="OR Choices" value={optionalQuestions} />
      <StatCard icon={Clock} label="Duration" value={duration} />
      <StatCard icon={BookOpenCheck} label="Units Covered" value={totalUnits} />
    </div>
  )
}
