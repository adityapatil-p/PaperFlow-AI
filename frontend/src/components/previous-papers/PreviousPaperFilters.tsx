import { RotateCcw, Search, X } from "lucide-react"

import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import {
  getUniqueInstitutions,
  getUniqueExamTypes,
  getUniqueSessions,
  getUniqueYears,
  type PreviousPaper,
  type ExamType,
  type Session,
} from "@/lib/previous-papers"

export interface PreviousPaperFiltersState {
  search: string
  institution: string
  examType: string
  session: string
  year: string
}

export const EMPTY_PREVIOUS_PAPER_FILTERS: PreviousPaperFiltersState = {
  search: "",
  institution: "",
  examType: "",
  session: "",
  year: "",
}

export function PreviousPaperFilters({
  filters,
  onChange,
  papers,
  resultCount,
  totalCount,
  isFiltering,
}: {
  filters: PreviousPaperFiltersState
  onChange: (next: PreviousPaperFiltersState) => void
  papers: PreviousPaper[]
  resultCount: number
  totalCount: number
  isFiltering: boolean
}) {
  function update(key: keyof PreviousPaperFiltersState, next: string) {
    onChange({ ...filters, [key]: next })
  }

  const institutionOptions = getUniqueInstitutions(papers).map((inst) => ({
    value: inst,
    label: inst,
  }))

  const examTypeOptions = getUniqueExamTypes(papers).map((et) => ({
    value: et,
    label: et,
  }))

  const sessionOptions = getUniqueSessions(papers).map((s) => ({
    value: s,
    label: s,
  }))

  const yearOptions = getUniqueYears(papers).map((y) => ({
    value: y,
    label: y,
  }))

  return (
    <section className="rounded-[20px] border border-border bg-card p-5 shadow-clay-sm sm:p-6">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={filters.search}
          onChange={(event) => update("search", event.target.value)}
          placeholder="Search papers by institution, subject, exam type, year…"
          aria-label="Search previous papers"
          className="pr-9 pl-9"
        />
        {filters.search ? (
          <button
            type="button"
            onClick={() => update("search", "")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Select
          aria-label="Filter by institution"
          value={filters.institution}
          onValueChange={(next) => update("institution", next)}
          options={institutionOptions}
          placeholder="All Institutions"
        />
        <Select
          aria-label="Filter by exam type"
          value={filters.examType}
          onValueChange={(next) => update("examType", next)}
          options={examTypeOptions}
          placeholder="All Exam Types"
        />
        <Select
          aria-label="Filter by session"
          value={filters.session}
          onValueChange={(next) => update("session", next)}
          options={sessionOptions}
          placeholder="All Sessions"
        />
        <Select
          aria-label="Filter by year"
          value={filters.year}
          onValueChange={(next) => update("year", next)}
          options={yearOptions}
          placeholder="All Years"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
        <p className="text-xs text-muted-foreground">
          Showing {resultCount} of {totalCount} {totalCount === 1 ? "paper" : "papers"}
        </p>
        <button
          type="button"
          disabled={!isFiltering}
          onClick={() => onChange(EMPTY_PREVIOUS_PAPER_FILTERS)}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset Filters
        </button>
      </div>
    </section>
  )
}
