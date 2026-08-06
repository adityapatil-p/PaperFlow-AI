import { useState } from "react"
import {
  CheckCircle2,
  Download,
  Eye,
  Library,
  Search,
  type LucideIcon,
} from "lucide-react"

import {
  EMPTY_PAPER_SEARCH,
  MOCK_PREVIOUS_PAPERS,
  PAPER_SEARCH_BRANCHES,
  PAPER_SEARCH_SEMESTERS,
  PAPER_SEARCH_UNIVERSITIES,
  PAPER_SEARCH_YEARS,
  SUBJECT_OPTIONS,
  buildPaperQuestion,
  filterPreviousPapers,
  subjectLabel,
  type PaperSearchCriteria,
  type PreviousPaper,
  type Question,
} from "@/lib/question-bank"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { Select } from "@/components/ui/select"
import { QuestionEmptyState } from "@/components/question-bank/QuestionEmptyState"
import { FormField } from "@/components/workspace/create-workspace/FormField"

const PREVIEW_LINES: Record<string, string[]> = {
  "data-structures": [
    "Define a linked list and compare it with an array. (4 marks)",
    "Trace the output of an in-order traversal on the given binary tree. (6 marks)",
    "Explain collision resolution using linear probing. (4 marks)",
  ],
  "operating-systems": [
    "Compare pre-emptive and non-pre-emptive scheduling. (4 marks)",
    "Explain the four necessary conditions for deadlock. (4 marks)",
    "Describe demand paging with an example. (6 marks)",
  ],
  dbms: [
    "Write an SQL query to find the second highest salary. (2 marks)",
    "Normalize the given relation to 3NF. (8 marks)",
    "Explain the ACID properties of transactions. (4 marks)",
  ],
  "computer-networks": [
    "Differentiate TCP and UDP with examples. (4 marks)",
    "Explain distance vector routing with an example. (6 marks)",
    "Describe the OSI model layers briefly. (4 marks)",
  ],
}

function previewLines(subject: string) {
  return PREVIEW_LINES[subject] ?? [
    "Explain the core concepts from this unit. (4 marks)",
    "Solve the given problem step by step. (6 marks)",
  ]
}

function optionLabel(
  options: { value: string; label: string }[],
  value: string,
) {
  return options.find((option) => option.value === value)?.label ?? value
}

function Field({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: React.ReactNode
}) {
  return (
    <FormField label={label}>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <div className="[&>div]:pl-9">{children}</div>
      </div>
    </FormField>
  )
}

export function PreviousPapersSearch({
  open,
  onOpenChange,
  onImport,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (questions: Question[]) => void
}) {
  const [criteria, setCriteria] = useState<PaperSearchCriteria>(EMPTY_PAPER_SEARCH)
  const [searched, setSearched] = useState(false)
  const [results, setResults] = useState<PreviousPaper[]>([])
  const [importedIds, setImportedIds] = useState<string[]>([])
  const [previewId, setPreviewId] = useState<string | null>(null)

  function update(key: keyof PaperSearchCriteria, next: string) {
    setCriteria((current) => ({ ...current, [key]: next }))
  }

  function handleSearch() {
    setResults(filterPreviousPapers(MOCK_PREVIOUS_PAPERS, criteria))
    setSearched(true)
    setPreviewId(null)
  }

  function handleImportPaper(paper: PreviousPaper) {
    if (importedIds.includes(paper.id)) return
    setImportedIds((current) => [...current, paper.id])
    onImport([buildPaperQuestion(paper)])
  }

  function closeSearch() {
    setCriteria(EMPTY_PAPER_SEARCH)
    setSearched(false)
    setResults([])
    setImportedIds([])
    setPreviewId(null)
    onOpenChange(false)
  }

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) closeSearch()
      }}
      title="Search Previous Year Papers"
      description="Find past question papers from supported universities and import reusable questions."
      panelClassName="max-w-2xl"
      footer={
        <Button type="button" variant="secondary" onClick={closeSearch}>
          Done
        </Button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-5">
          <Field icon={Library} label="University">
            <Select
              value={criteria.university}
              onValueChange={(next) => update("university", next)}
              options={PAPER_SEARCH_UNIVERSITIES}
              placeholder="Select university"
            />
          </Field>
          <Field icon={Library} label="Branch">
            <Select
              value={criteria.branch}
              onValueChange={(next) => update("branch", next)}
              options={PAPER_SEARCH_BRANCHES}
              placeholder="Select branch"
            />
          </Field>
          <Field icon={Library} label="Semester">
            <Select
              value={criteria.semester}
              onValueChange={(next) => update("semester", next)}
              options={PAPER_SEARCH_SEMESTERS}
              placeholder="Select semester"
            />
          </Field>
          <Field icon={Library} label="Subject">
            <Select
              value={criteria.subject}
              onValueChange={(next) => update("subject", next)}
              options={SUBJECT_OPTIONS}
              placeholder="Select subject"
            />
          </Field>
          <Field icon={Library} label="Year">
            <Select
              value={criteria.year}
              onValueChange={(next) => update("year", next)}
              options={PAPER_SEARCH_YEARS}
              placeholder="Select year"
            />
          </Field>
        </div>

        <Button
          type="button"
          onClick={handleSearch}
          className="w-full gap-2"
        >
          <Search className="size-4" aria-hidden="true" />
          Search Papers
        </Button>

        <div>
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Results
          </p>

          {!searched ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Library className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-medium text-foreground">
                Ready when you are
              </p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground">
                Set your criteria and search to browse previous year papers
                across universities.
              </p>
            </div>
          ) : results.length === 0 ? (
            <QuestionEmptyState variant="search" />
          ) : (
            <ul className="space-y-3">
              {results.map((paper) => {
                const isImported = importedIds.includes(paper.id)
                const isPreviewing = previewId === paper.id
                return (
                  <li
                    key={paper.id}
                    className="rounded-2xl border border-border/70 bg-background/50 p-4 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-border"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {paper.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {optionLabel(PAPER_SEARCH_UNIVERSITIES, paper.university)} ·{" "}
                          {optionLabel(PAPER_SEARCH_BRANCHES, paper.branch)} ·{" "}
                          {subjectLabel(paper.subject)}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {paper.pages} pages
                      </span>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3.5">
                      <span className="text-[11px] text-muted-foreground">
                        {paper.semester} · {paper.year}
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setPreviewId((current) =>
                              current === paper.id ? null : paper.id,
                            )
                          }
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          Preview
                        </Button>
                        {isImported ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-success">
                            <CheckCircle2 className="size-3.5" aria-hidden="true" />
                            Imported
                          </span>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleImportPaper(paper)}
                          >
                            <Download className="size-3.5" aria-hidden="true" />
                            Import
                          </Button>
                        )}
                      </div>
                    </div>

                    {isPreviewing ? (
                      <div className="mt-3.5 rounded-xl bg-muted/50 p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Preview
                        </p>
                        <ul className="mt-2.5 space-y-2">
                          {previewLines(paper.subject).map((line) => (
                            <li
                              key={line}
                              className="flex items-start gap-2 text-xs leading-relaxed text-foreground"
                            >
                              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary/50" aria-hidden="true" />
                              {line}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  )
}
