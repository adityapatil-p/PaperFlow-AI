import {
  BookOpenCheck,
  ClipboardList,
  Clock,
  FileText,
  ListChecks,
  Layers,
  Shuffle,
  Sigma,
} from "lucide-react"

import type { Blueprint } from "@/lib/blueprint"

export function BlueprintSummaryPanel({ blueprint }: { blueprint: Blueprint }) {
  const items = [
    { icon: ClipboardList, label: "Pattern", value: blueprint.patternLabel },
    { icon: FileText, label: "Question Groups", value: `${blueprint.questionGroups.length}` },
    { icon: Sigma, label: "Max Marks", value: `${blueprint.maximumMarks}` },
    { icon: ListChecks, label: "Sub-Questions", value: `${blueprint.totalQuestions}` },
    { icon: Clock, label: "Duration", value: blueprint.duration },
    { icon: Shuffle, label: "OR Choice Sub-Qs", value: `${blueprint.choiceQuestions}` },
    { icon: BookOpenCheck, label: "Units Covered", value: `${blueprint.totalUnits} of ${blueprint.totalUnits}` },
    { icon: Layers, label: "University", value: blueprint.university.split(" ").slice(0, 2).join(" ") },
  ]

  return (
    <aside className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm lg:sticky lg:top-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold tracking-tight text-foreground">Blueprint Summary</h3>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
          <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
          Auto
        </span>
      </div>

      <dl className="mt-4 flex flex-col">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between gap-3 border-b border-border/50 py-3 last:border-b-0"
          >
            <dt className="inline-flex min-w-0 items-center gap-2 text-[13px] text-muted-foreground">
              <item.icon className="size-3.5 shrink-0" aria-hidden="true" />
              {item.label}
            </dt>
            <dd className="shrink-0 text-[13px] font-semibold text-foreground">{item.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 rounded-xl bg-muted/40 px-3.5 py-2.5 text-[12px] leading-relaxed text-muted-foreground">
        The blueprint follows the selected university paper pattern. Question groups,
        sub-questions and marks are derived automatically.
      </p>
    </aside>
  )
}
