import { useRef, useState } from "react"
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
  buildPaperQuestion,
  searchPreviousPapers,
  type PaperSearchCriteria,
  type PreviousPaper,
} from "@/lib/previous-papers"
import {
  getBranchOptions,
  getCourseOptions,
  getSemesterOptions,
  getUniversityOptions,
  getYearOptions,
} from "@/data/universities"
import { SUBJECT_OPTIONS, subjectLabel, type Question } from "@/lib/question-bank"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { Select } from "@/components/ui/select"
import { QuestionEmptyState } from "@/components/question-bank/QuestionEmptyState"
import { FormField } from "@/components/workspace/create-workspace/FormField"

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
  const [searching, setSearching] = useState(false)
  const [results, setResults] = useState<PreviousPaper[]>([])
  const [importedIds, setImportedIds] = useState<string[]>([])
  const [previewId, setPreviewId] = useState<string | null>(null)
  const searchTokenRef = useRef(0)

  const courseOptions = getCourseOptions(criteria.university)
  const branchOptions = getBranchOptions(criteria.university)
  const semesterOptions = getSemesterOptions(criteria.university)
  const yearOptions = getYearOptions(criteria.university)

  function update(key: keyof PaperSearchCriteria, next: string) {
    setCriteria((current) => ({ ...current, [key]: next }))
  }

  function handleUniversityChange(next: string) {
    setCriteria((current) => ({
      ...current,
      university: next,
      course: "",
      branch: "",
      semester: "",
      year: "",
    }))
  }

  async function handleSearch() {
    if (searching) return
    const token = ++searchTokenRef.current
    setSearching(true)
    setSearched(true)
    setPreviewId(null)
    const result = await searchPreviousPapers(criteria)
    if (token !== searchTokenRef.current) return
    setResults(result.papers)
    setSearching(false)
  }

  function handleImportPaper(paper: PreviousPaper) {
    if (importedIds.includes(paper.id)) return
    setImportedIds((current) => [...current, paper.id])
    onImport([buildPaperQuestion(paper)])
  }

  function closeSearch() {
    searchTokenRef.current++
    setSearching(false)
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
              onValueChange={handleUniversityChange}
              options={getUniversityOptions()}
              placeholder="Select university"
            />
          </Field>
          <Field icon={Library} label="Course">
            <Select
              value={criteria.course}
              onValueChange={(next) => update("course", next)}
              options={courseOptions}
              placeholder="Select course"
              disabled={!criteria.university}
            />
          </Field>
          <Field icon={Library} label="Branch">
            <Select
              value={criteria.branch}
              onValueChange={(next) => update("branch", next)}
              options={branchOptions}
              placeholder="Select branch"
              disabled={!criteria.university}
            />
          </Field>
          <Field icon={Library} label="Semester">
            <Select
              value={criteria.semester}
              onValueChange={(next) => update("semester", next)}
              options={semesterOptions}
              placeholder="Select semester"
              disabled={!criteria.university}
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
              options={yearOptions}
              placeholder="Select year"
              disabled={!criteria.university}
            />
          </Field>
        </div>

        <Button
          type="button"
          onClick={handleSearch}
          disabled={searching}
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
            <QuestionEmptyState
              variant="search"
              title="No Papers Found"
              description="No publicly available papers were found."
            />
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
                          {paper.universityName} · {paper.branch} ·{" "}
                          {subjectLabel(paper.subject)}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {paper.pages} pages
                      </span>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3.5">
                      <span className="text-[11px] text-muted-foreground">
                        Semester {paper.semester} · {paper.year}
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
                          {paper.preview.map((line) => (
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
