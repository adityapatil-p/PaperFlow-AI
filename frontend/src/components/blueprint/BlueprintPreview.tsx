import { Clock, Lock, Sigma } from "lucide-react"

import type { Blueprint, BlueprintQuestionGroup } from "@/lib/blueprint"
import { getSubjectById } from "@/lib/academic-subjects"

function QuestionGroupPreview({ group }: { group: BlueprintQuestionGroup }) {
  if (group.type === "choice") {
    return (
      <div>
        {group.questions.map((question, qi) => (
          <div key={qi}>
            {qi > 0 ? (
              <div className="my-3 flex items-center gap-3">
                <div className="h-px flex-1 bg-border/60" />
                <span className="text-[13px] font-bold text-primary">OR</span>
                <div className="h-px flex-1 bg-border/60" />
              </div>
            ) : null}
            {question.subQuestions.map((sq) => (
              <div
                key={sq.label}
                className="flex items-center justify-between border-b border-dashed border-border/70 py-2.5"
              >
                <span className="text-[13px] text-foreground">
                  {question.label}({sq.label}){" "}
                  <span className="text-foreground/60">______________________</span>
                </span>
                <span className="text-[12px] font-semibold tabular-nums text-foreground">
                  {sq.marks} M
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    )
  }

  const question = group.questions[0]!
  return (
    <div>
      {question.subQuestions.map((sq) => (
        <div
          key={sq.label}
          className="flex items-center justify-between border-b border-dashed border-border/70 py-2.5 last:border-b-0"
        >
          <span className="text-[13px] text-foreground">
            {question.label}({sq.label}){" "}
            <span className="text-foreground/60">______________________</span>
          </span>
          <span className="text-[12px] font-semibold tabular-nums text-foreground">
            {sq.marks} M
          </span>
        </div>
      ))}
    </div>
  )
}

export function BlueprintPreview({
  blueprint,
  subjectName,
}: {
  blueprint: Blueprint
  subjectName?: string
}) {
  const subject = blueprint.subjectId ? getSubjectById(blueprint.subjectId) : null
  const subjectDisplayName = subjectName ?? subject?.name ?? blueprint.subjectId ?? "Subject not selected"

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-clay-sm">
      <div className="border-b border-border/60 bg-muted/30 px-5 py-3 sm:px-6">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Live Blueprint Preview
        </h2>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          Question paper structure that updates as you adjust the blueprint.
        </p>
      </div>

      <div className="px-5 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-2xl">
          <header className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {blueprint.university}
            </p>
            <h3 className="mt-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {blueprint.patternLabel.replace(/.*—\s*/, "")} Examination
            </h3>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Subject: <span className="font-medium text-foreground">{subjectDisplayName}</span> ·{" "}
              {blueprint.questionGroups.length} Question Groups
            </p>
            <div className="mt-3 flex items-center justify-center gap-4 text-[12px] font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Sigma className="size-3.5" aria-hidden="true" />
                Max Marks: {blueprint.maximumMarks}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden="true" />
                Time: {blueprint.duration}
              </span>
            </div>
          </header>

          <div className="mt-6 border-t-2 border-border pt-4">
            <p className="text-center text-[12px] text-muted-foreground">
              Instructions: {blueprint.instructions[0] ?? "Attempt all question groups."}
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-6">
            {blueprint.questionGroups.map((group) => (
              <div key={group.number}>
                <div className="flex items-center justify-between gap-3">
                  <h4 className="text-[13px] font-bold uppercase tracking-wide text-foreground">
                    Group {group.number} — {group.unit}
                  </h4>
                  <span className="text-[12px] font-semibold tabular-nums text-muted-foreground">
                    {group.totalMarks} Marks
                  </span>
                </div>
                <p className="mt-1 text-[12px] italic text-muted-foreground">
                  {group.type === "choice"
                    ? "Attempt EITHER Question 1 OR Question 2."
                    : "Compulsory."}
                </p>
                <div className="mt-2.5">
                  <QuestionGroupPreview group={group} />
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground/80">
            <Lock className="size-3" aria-hidden="true" />
            Auto-generated blueprint · lock it in the footer before generating the paper
          </p>
        </div>
      </div>
    </section>
  )
}
