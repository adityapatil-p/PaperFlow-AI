import { motion } from "framer-motion"
import { CheckCircle2, Circle, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Blueprint } from "@/lib/blueprint"
import type { PaperSet } from "@/lib/generate-paper"

function pipelineStages(blueprint: Blueprint, set: PaperSet) {
  return [
    {
      label: "Analyzing question bank",
      detail: `Scanning candidate questions for ${blueprint.totalUnits} units and Bloom levels`,
    },
    {
      label: "Mapping to blueprint",
      detail: `Aligning questions with the ${blueprint.patternLabel} blueprint`,
    },
    {
      label: "Allocating marks",
      detail: `Distributing ${blueprint.maximumMarks} marks across ${blueprint.questionGroups.length} question groups`,
    },
    {
      label: "Formatting paper",
      detail: `Building the print-ready Set ${set} RTMNU-style question paper`,
    },
  ]
}

export function GenerationProgress({
  blueprint,
  set,
  stage,
  progress,
}: {
  blueprint: Blueprint
  set: PaperSet
  stage: number
  progress: number
}) {
  const stages = pipelineStages(blueprint, set)

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              AI Pipeline
            </h2>
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              Generating Set {set} question paper…
            </p>
          </div>
        </div>
        <span className="shrink-0 text-sm font-bold tabular-nums text-primary">
          {Math.round(progress)}%
        </span>
      </div>

      <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <motion.span
          className="block h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ ease: "linear", duration: 0.1 }}
        />
      </div>

      <ol className="mt-6 flex flex-col gap-4">
        {stages.map((item, index) => {
          const isDone = index < stage
          const isActive = index === stage
          return (
            <li key={item.label} className="flex items-start gap-3">
              {isDone ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              ) : isActive ? (
                <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin text-primary" aria-hidden="true" />
              ) : (
                <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground/50" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p
                  className={cn(
                    "text-[13px] font-medium",
                    isDone ? "text-muted-foreground" : isActive ? "text-foreground" : "text-muted-foreground/60",
                  )}
                >
                  {item.label}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
