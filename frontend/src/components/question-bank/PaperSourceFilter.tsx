import { Building2, RotateCcw } from "lucide-react"

import {
  EXAM_TYPE_OPTIONS,
  EMPTY_SOURCE_FILTERS,
  SESSION_OPTIONS,
  YEAR_OPTIONS,
  getUniqueInstitutions,
  type Question,
  type SourceFiltersState,
} from "@/lib/question-bank"
import { Select } from "@/components/ui/select"

export function PaperSourceFilter({
  questions,
  sourceFilters,
  onSourceFilterChange,
  isFiltering,
}: {
  questions: Question[]
  sourceFilters: SourceFiltersState
  onSourceFilterChange: (next: SourceFiltersState) => void
  isFiltering: boolean
}) {
  const institutionOptions = getUniqueInstitutions(questions).map((inst) => ({
    value: inst,
    label: inst,
  }))

  function update(key: keyof SourceFiltersState, next: string) {
    onSourceFilterChange({ ...sourceFilters, [key]: next })
  }

  const activeSourceLabel = (() => {
    const parts: string[] = []
    if (sourceFilters.institution) parts.push(sourceFilters.institution)
    if (sourceFilters.examType) parts.push(sourceFilters.examType)
    if (sourceFilters.session) parts.push(sourceFilters.session)
    if (sourceFilters.year) parts.push(sourceFilters.year)
    return parts.length > 0 ? parts.join(" · ") : null
  })()

  return (
    <section className="rounded-[20px] border border-border bg-card p-4 shadow-clay-sm sm:p-5">
      <div className="flex items-center gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <Building2 className="size-3.5" aria-hidden="true" />
        </span>
        <h3 className="text-sm font-semibold tracking-tight text-foreground">Paper Source</h3>
        {activeSourceLabel ? (
          <span className="ml-auto truncate rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
            {activeSourceLabel}
          </span>
        ) : null}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Select
          aria-label="Filter by institution"
          value={sourceFilters.institution}
          onValueChange={(next) => update("institution", next)}
          options={institutionOptions}
          placeholder="Institution"
        />
        <Select
          aria-label="Filter by exam type"
          value={sourceFilters.examType}
          onValueChange={(next) => update("examType", next)}
          options={EXAM_TYPE_OPTIONS}
          placeholder="Exam Type"
        />
        <Select
          aria-label="Filter by session"
          value={sourceFilters.session}
          onValueChange={(next) => update("session", next)}
          options={SESSION_OPTIONS}
          placeholder="Session"
        />
        <Select
          aria-label="Filter by year"
          value={sourceFilters.year}
          onValueChange={(next) => update("year", next)}
          options={YEAR_OPTIONS}
          placeholder="Year"
        />
      </div>

      {isFiltering ? (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => onSourceFilterChange(EMPTY_SOURCE_FILTERS)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Clear Source Filters
          </button>
        </div>
      ) : null}
    </section>
  )
}
