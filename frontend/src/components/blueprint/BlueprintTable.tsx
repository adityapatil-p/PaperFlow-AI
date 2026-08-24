import { BookMarked, Quote, Repeat } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  BLOOM_LEVEL_OPTIONS,
  DIFFICULTY_OPTIONS,
  bloomLevelLabel,
  type BloomLevel,
  type Difficulty,
} from "@/lib/question-bank"
import { BLOOM_BAR } from "@/lib/bloom-mapping"
import {
  dominantDifficulty,
  dominantLevel,
  type Blueprint,
  type BlueprintQuestionGroup,
} from "@/lib/blueprint"
import { QuestionTag } from "@/components/question-bank/QuestionTag"

const DIFFICULTY_FILL: Record<Difficulty, string> = {
  easy: "bg-success",
  medium: "bg-warning",
  hard: "bg-destructive",
}

function BloomCell({ group }: { group: BlueprintQuestionGroup }) {
  const acc: Record<string, number> = { remember: 0, understand: 0, apply: 0, analyze: 0, evaluate: 0, create: 0 }
  for (const q of group.questions) {
    for (const sq of q.subQuestions) {
      if (sq.bloomLevel) acc[sq.bloomLevel] += sq.marks
    }
  }
  const total = Object.values(acc).reduce((s, v) => s + v, 0) || 1
  const mix: Record<string, number> = {}
  for (const [k, v] of Object.entries(acc)) {
    mix[k] = Math.round((v / total) * 100)
  }
  const dominant = dominantLevel(mix as Record<BloomLevel, number>)
  return (
    <div className="w-32">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-foreground">{bloomLevelLabel(dominant)}</span>
        <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
          {mix[dominant]}%
        </span>
      </div>
      <div className="mt-1.5 flex h-1.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {BLOOM_LEVEL_OPTIONS.map((option) => (
          <span
            key={option.value}
            className={cn("h-full min-w-[2px] rounded-full", BLOOM_BAR[option.value as BloomLevel])}
            style={{ width: `${mix[option.value] ?? 0}%` }}
          />
        ))}
      </div>
    </div>
  )
}

function DifficultyCell({ group }: { group: BlueprintQuestionGroup }) {
  const acc: Record<string, number> = { easy: 0, medium: 0, hard: 0 }
  for (const q of group.questions) {
    for (const sq of q.subQuestions) {
      if (sq.difficulty) acc[sq.difficulty] += sq.marks
    }
  }
  const total = Object.values(acc).reduce((s, v) => s + v, 0) || 1
  const mix: Record<string, number> = {}
  for (const [k, v] of Object.entries(acc)) {
    mix[k] = Math.round((v / total) * 100)
  }
  const dominant = dominantDifficulty(mix as Record<Difficulty, number>)
  return (
    <div className="w-28">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium capitalize text-foreground">{dominant}</span>
        <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
          {mix[dominant]}%
        </span>
      </div>
      <div className="mt-1.5 flex h-1.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {DIFFICULTY_OPTIONS.map((option) => (
          <span
            key={option.value}
            className={cn("h-full min-w-[2px] rounded-full", DIFFICULTY_FILL[option.value as Difficulty])}
            style={{ width: `${mix[option.value] ?? 0}%` }}
          />
        ))}
      </div>
    </div>
  )
}

function GroupCell({ group }: { group: BlueprintQuestionGroup }) {
  const subQCount = group.questions[0]?.subQuestions.length ?? 0
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
        {group.number}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-medium text-foreground">{group.unit}</p>
        <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
          {subQCount} sub-questions · {group.type === "choice" ? "OR choice" : "Compulsory"}
        </p>
      </div>
    </div>
  )
}

export function BlueprintTable({ blueprint }: { blueprint: Blueprint }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-clay-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border/60">
              {["Group", "Structure", "Marks", "Bloom %", "CO Mapping", "Difficulty"].map(
                (heading) => (
                  <th
                    key={heading}
                    className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {blueprint.questionGroups.map((group) => {
              const subQCount = group.questions[0]?.subQuestions.length ?? 0
              const coLabels = Array.from({ length: blueprint.totalUnits }, (_, i) => `CO${i + 1}`)
              const coMapping = coLabels[group.number - 1] ?? `CO${group.number}`
              return (
                <tr key={group.number} className="border-b border-border/40 last:border-b-0">
                  <td className="px-4 py-3.5">
                    <GroupCell group={group} />
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-[13px] font-semibold tabular-nums text-foreground">
                      {group.type === "choice" ? "2 options" : "1 option"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {subQCount} sub-questions each
                    </p>
                    {group.type === "choice" ? (
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-primary">
                        <Repeat className="size-2.5" aria-hidden="true" />
                        OR
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-[13px] font-bold tabular-nums text-foreground">
                      {group.totalMarks}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <BloomCell group={group} />
                  </td>
                  <td className="px-4 py-3.5">
                    <QuestionTag tone="primary">
                      <Quote className="size-3" aria-hidden="true" />
                      {coMapping}
                    </QuestionTag>
                  </td>
                  <td className="px-4 py-3.5">
                    <DifficultyCell group={group} />
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-border/60 bg-muted/30">
              <td className="px-4 py-3.5">
                <span className="text-[13px] font-bold text-foreground">Total</span>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <BookMarked className="size-3" aria-hidden="true" />
                  {blueprint.questionGroups.length} groups
                </p>
              </td>
              <td className="px-4 py-3.5">
                <span className="text-[13px] font-bold tabular-nums text-foreground">
                  {blueprint.totalQuestions}
                </span>
              </td>
              <td className="px-4 py-3.5">
                <span className="text-[13px] font-bold tabular-nums text-foreground">
                  {blueprint.maximumMarks}
                </span>
              </td>
              <td className="px-4 py-3.5">
                <span className="text-[11px] text-muted-foreground">—</span>
              </td>
              <td className="px-4 py-3.5">
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  CO1 – CO{blueprint.totalUnits}
                </span>
              </td>
              <td className="px-4 py-3.5">
                <span className="text-[11px] text-muted-foreground">—</span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
