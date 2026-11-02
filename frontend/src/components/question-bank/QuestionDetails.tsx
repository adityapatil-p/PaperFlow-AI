import { useState } from "react"
import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import {
  CheckCircle2,
  ExternalLink,
  FileQuestion,
  HelpCircle,
  History,
  Lightbulb,
  PenLine,
  Repeat,
  StickyNote,
  Tags,
  X,
} from "lucide-react"

import questionBankIllustration from "@/assets/images/question-bank/question-bank.svg"
import { cn } from "@/lib/utils"
import {
  BLOOM_TONE,
  DIFFICULTY_TONE,
  EXTRACTION_STATUS_TONE,
  VERIFICATION_TONE,
  bloomLevelLabel,
  difficultyLabel,
  examTypeLabel,
  extractionStatusLabel,
  formatDateLabel,
  questionTypeLabel,
  subjectLabel,
  verificationLabel,
  type Question,
} from "@/lib/question-bank"
import { QuestionStatusBadge } from "@/components/question-bank/QuestionStatusBadge"
import { QuestionTag } from "@/components/question-bank/QuestionTag"
import { Button } from "@/components/ui/button"
import { apiUpdateQuestion } from "@/lib/api"
import { CheckCircle, ShieldCheck } from "lucide-react"

function SectionLabel({
  icon: Icon,
  children,
}: {
  icon: LucideIcon
  children: ReactNode
}) {
  return (
    <div className="mb-2.5 flex items-center gap-1.5">
      <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {children}
      </h3>
    </div>
  )
}

function MetaTile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border/70 bg-background/50 px-3 py-2.5">
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div className="mt-1 min-w-0">{children}</div>
    </div>
  )
}

function MetaValue({ children }: { children: ReactNode }) {
  return (
    <p className="truncate text-[13px] font-medium text-foreground">{children}</p>
  )
}

export function QuestionDetails({
  question,
  onClose,
  onUpdate,
  className,
}: {
  question: Question | null
  onClose?: () => void
  onUpdate?: () => void
  className?: string
}) {
  const [updating, setUpdating] = useState<string | null>(null)
  return (
    <section
      className={cn(
        "overflow-hidden rounded-[20px] border border-border bg-card shadow-clay-sm",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <FileQuestion className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold tracking-tight text-foreground">
              Question Details
            </h2>
            <p className="truncate text-[11px] text-muted-foreground">
              {question ? "Preview selected question" : "Select a question to preview"}
            </p>
          </div>
        </div>
        {question ? (
          <div className="flex items-center gap-2">
            {question.verificationStatus !== "verified" && (
              <Button
                variant="outline"
                size="sm"
                disabled={updating === "approve"}
                onClick={async () => {
                  setUpdating("approve")
                  try {
                    await apiUpdateQuestion(question.id, { reviewStatus: "Approved" })
                    onUpdate?.()
                  } finally {
                    setUpdating(null)
                  }
                }}
              >
                <CheckCircle className="size-3.5" aria-hidden="true" />
                {updating === "approve" ? "Approving..." : "Approve"}
              </Button>
            )}
            {question.extractionStatus !== "verified" && (
              <Button
                variant="outline"
                size="sm"
                disabled={updating === "verify"}
                onClick={async () => {
                  setUpdating("verify")
                  try {
                    await apiUpdateQuestion(question.id, { extractionStatus: "Verified" })
                    onUpdate?.()
                  } finally {
                    setUpdating(null)
                  }
                }}
              >
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                {updating === "verify" ? "Verifying..." : "Verify Extraction"}
              </Button>
            )}
          </div>
        ) : null}
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to question list"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </header>

      {question ? (
        <div className="p-5 sm:p-6 md:max-h-[calc(100dvh-13rem)] md:overflow-y-auto">
          <div className="space-y-6">
            <div>
              <SectionLabel icon={HelpCircle}>Question</SectionLabel>
              <div className="rounded-xl border border-border/70 bg-background/50 p-4">
                <p className="text-[15px] font-medium leading-relaxed tracking-tight text-foreground">
                  {question.text}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <QuestionStatusBadge status={question.status} />
                  <QuestionTag className={VERIFICATION_TONE[question.verificationStatus]} dot>
                    {verificationLabel(question.verificationStatus)}
                  </QuestionTag>
                </div>
              </div>
            </div>

            <div>
              <SectionLabel icon={Lightbulb}>Model Answer</SectionLabel>
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-[13px] leading-relaxed text-foreground">
                  {question.modelAnswer || "No model answer provided."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <MetaTile label="Subject">
                <MetaValue>{subjectLabel(question.subject)}</MetaValue>
              </MetaTile>
              <MetaTile label="Unit">
                <MetaValue>{question.unit}</MetaValue>
              </MetaTile>
              <MetaTile label="Bloom Level">
                <QuestionTag className={BLOOM_TONE[question.bloomLevel]}>
                  {bloomLevelLabel(question.bloomLevel)}
                </QuestionTag>
              </MetaTile>
              <MetaTile label="Difficulty">
                <QuestionTag className={DIFFICULTY_TONE[question.difficulty]}>
                  {difficultyLabel(question.difficulty)}
                </QuestionTag>
              </MetaTile>
              <MetaTile label="Marks">
                <MetaValue>
                  {question.marks} {question.marks === 1 ? "Mark" : "Marks"}
                </MetaValue>
              </MetaTile>
              <MetaTile label="Question Type">
                <MetaValue>{questionTypeLabel(question.type)}</MetaValue>
              </MetaTile>
              <MetaTile label="CO Mapping">
                <MetaValue>{question.co || "—"}</MetaValue>
              </MetaTile>
              <MetaTile label="Source">
                <MetaValue>{question.source || "—"}</MetaValue>
              </MetaTile>
              {question.paperSource ? (
                <>
                  <MetaTile label="Institution">
                    <MetaValue>{question.paperSource.institution}</MetaValue>
                  </MetaTile>
                  <MetaTile label="Exam Type">
                    <MetaValue>{examTypeLabel(question.paperSource.examType)}</MetaValue>
                  </MetaTile>
                  {question.paperSource.session ? (
                    <MetaTile label="Session">
                      <MetaValue>
                        {question.paperSource.session} {question.paperSource.year}
                      </MetaValue>
                    </MetaTile>
                  ) : null}
                  {question.paperSource.courseCode ? (
                    <MetaTile label="Course Code">
                      <MetaValue>{question.paperSource.courseCode}</MetaValue>
                    </MetaTile>
                  ) : null}
                </>
              ) : null}
              <MetaTile label="Usage Count">
                <div className="flex items-center gap-1.5">
                  <Repeat className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <MetaValue>
                    {question.usageCount} {question.usageCount === 1 ? "time" : "times"}
                  </MetaValue>
                </div>
              </MetaTile>
              <MetaTile label="Verification">
                <QuestionTag className={VERIFICATION_TONE[question.verificationStatus]} dot>
                  {verificationLabel(question.verificationStatus)}
                </QuestionTag>
              </MetaTile>
              <MetaTile label="Extraction">
                {question.extractionStatus ? (
                  <QuestionTag className={EXTRACTION_STATUS_TONE[question.extractionStatus]}>
                    {extractionStatusLabel(question.extractionStatus)}
                  </QuestionTag>
                ) : (
                  <MetaValue>—</MetaValue>
                )}
              </MetaTile>
              {question.questionNumber ? (
                <MetaTile label="Question Number">
                  <MetaValue>Q{question.questionNumber}</MetaValue>
                </MetaTile>
              ) : null}
              {question.sourcePage ? (
                <MetaTile label="Source Page">
                  <MetaValue>Page {question.sourcePage}</MetaValue>
                </MetaTile>
              ) : null}
              <MetaTile label="Created Date">
                <MetaValue>{formatDateLabel(question.createdAt)}</MetaValue>
              </MetaTile>
              <MetaTile label="Last Updated">
                <MetaValue>{formatDateLabel(question.updatedAt)}</MetaValue>
              </MetaTile>
            </div>

            {question.paperSource?.sourceUrl ? (
              <div>
                <SectionLabel icon={ExternalLink}>Source Paper</SectionLabel>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => window.open(question.paperSource!.sourceUrl, "_blank", "noopener,noreferrer")}
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  View Source Paper PDF
                </Button>
              </div>
            ) : null}

            <div>
              <SectionLabel icon={Tags}>Keywords</SectionLabel>
              {question.keywords.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {question.keywords.map((keyword) => (
                    <QuestionTag key={keyword}>#{keyword}</QuestionTag>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-muted-foreground">No keywords added.</p>
              )}
            </div>

            <div>
              <SectionLabel icon={History}>Usage History</SectionLabel>
              {question.usageHistory.length > 0 ? (
                <ul className="space-y-2">
                  {question.usageHistory.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/40 px-3 py-2"
                    >
                      <span className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-foreground">
                          {entry.paper}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatDateLabel(entry.date)}
                        </p>
                      </span>
                      <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-muted-foreground">
                  Not used in any paper yet.
                </p>
              )}
            </div>

            <div>
              <SectionLabel icon={StickyNote}>Teacher Notes</SectionLabel>
              <p className="text-[13px] leading-relaxed text-foreground">
                {question.teacherNotes || "No notes added for this question."}
              </p>
            </div>

            <div>
              <SectionLabel icon={PenLine}>Question History</SectionLabel>
              {question.recentEdits.length > 0 ? (
                <ul className="space-y-2.5">
                  {question.recentEdits.map((entry) => (
                    <li key={entry.id} className="flex items-center gap-2.5">
                      <span className="size-1.5 shrink-0 rounded-full bg-primary/50" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate text-[13px] text-foreground">
                        {entry.action}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {formatDateLabel(entry.date)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-muted-foreground">No history recorded yet.</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="relative flex items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 m-auto size-28 rounded-full bg-[radial-gradient(circle,rgb(109_93_246/0.12),transparent_70%)] blur-2xl"
            />
            <img
              src={questionBankIllustration}
              alt=""
              aria-hidden="true"
              className="relative size-28"
            />
          </div>
          <p className="mt-6 text-sm font-medium text-foreground">No question selected</p>
          <p className="mt-1.5 max-w-[15rem] text-xs leading-relaxed text-muted-foreground">
            Select a question from the list to preview its full details here.
          </p>
        </div>
      )}
    </section>
  )
}
