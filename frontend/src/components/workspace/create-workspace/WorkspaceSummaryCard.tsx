import type { ReactNode } from "react"
import { CheckCircle2, ListChecks } from "lucide-react"

import {
  DEPARTMENT_OPTIONS,
  SEMESTER_OPTIONS,
  formatFileSize,
  resolveOptionLabel,
} from "@/lib/create-workspace"
import type { BasicInfo } from "@/lib/create-workspace"
import type { UploadedFile } from "@/hooks/use-simulated-upload"
import { cn } from "@/lib/utils"

function SummaryRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
      <dt className="shrink-0 text-[13px] text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right text-sm font-medium text-foreground">
        {children}
      </dd>
    </div>
  )
}

function PendingValue({ children }: { children: ReactNode }) {
  return <span className="text-muted-foreground/80">{children}</span>
}

function UploadedValue({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 text-success">
      <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{children}</span>
    </span>
  )
}

export function WorkspaceSummaryCard({
  basicInfo,
  syllabus,
  papers,
  className,
}: {
  basicInfo: BasicInfo
  syllabus: UploadedFile | null
  papers: UploadedFile[]
  className?: string
}) {
  const hasSyllabus = syllabus?.status === "complete"
  const uploadedPapers = papers.filter((file) => file.status === "complete")

  return (
    <section
      className={cn(
        "rounded-[20px] border border-border bg-gradient-to-br from-primary/[0.04] via-card to-card shadow-clay-sm",
        className,
      )}
    >
      <header className="flex items-start gap-3.5 px-6 py-5 sm:px-7">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <ListChecks className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Workspace Summary
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            Updates automatically as you fill in the details.
          </p>
        </div>
      </header>
      <div className="border-t border-border/60 px-6 py-3 sm:px-7">
        <dl className="divide-y divide-border/60">
          <SummaryRow label="Subject">
            {basicInfo.subjectName.trim() ? (
              basicInfo.subjectName.trim()
            ) : (
              <PendingValue>Not specified</PendingValue>
            )}
          </SummaryRow>
          <SummaryRow label="Department">
            {basicInfo.department ? (
              <span className="block truncate">
                {resolveOptionLabel(DEPARTMENT_OPTIONS, basicInfo.department)}
              </span>
            ) : (
              <PendingValue>Not selected</PendingValue>
            )}
          </SummaryRow>
          <SummaryRow label="Semester">
            {basicInfo.semester ? (
              <span className="block truncate">
                {resolveOptionLabel(SEMESTER_OPTIONS, basicInfo.semester)}
              </span>
            ) : (
              <PendingValue>Not selected</PendingValue>
            )}
          </SummaryRow>
          <SummaryRow label="Syllabus">
            {hasSyllabus && syllabus ? (
              <UploadedValue>{syllabus.name}</UploadedValue>
            ) : (
              <PendingValue>Not uploaded</PendingValue>
            )}
          </SummaryRow>
          <SummaryRow label="Previous papers">
            {uploadedPapers.length > 0 ? (
              <UploadedValue>
                {uploadedPapers.length}{" "}
                {uploadedPapers.length === 1 ? "paper" : "papers"} ·{" "}
                {formatFileSize(
                  uploadedPapers.reduce((total, file) => total + file.size, 0),
                )}
              </UploadedValue>
            ) : (
              <PendingValue>Not uploaded</PendingValue>
            )}
          </SummaryRow>
        </dl>
      </div>
    </section>
  )
}
