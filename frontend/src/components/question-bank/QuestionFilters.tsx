import { RotateCcw, Search, X } from "lucide-react"

import {
  BLOOM_LEVEL_OPTIONS,
  DIFFICULTY_OPTIONS,
  EMPTY_FILTERS,
  EXTRACTION_STATUS_OPTIONS,
  QUESTION_TYPE_OPTIONS,
  STATUS_OPTIONS,
  SUBJECT_OPTIONS,
  VERIFICATION_OPTIONS,
  getUnitsForSubject,
  type QuestionFiltersState,
} from "@/lib/question-bank"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"

export function QuestionFilters({
  filters,
  onChange,
  resultCount,
  totalCount,
  isFiltering,
  subjectOptions = SUBJECT_OPTIONS,
  activeSubjectId,
  activeSubjectUnits,
}: {
  filters: QuestionFiltersState
  onChange: (next: QuestionFiltersState) => void
  resultCount: number
  totalCount: number
  isFiltering: boolean
  subjectOptions?: { value: string; label: string }[]
  activeSubjectId?: string
  activeSubjectUnits?: string[]
}) {
  function update(key: keyof QuestionFiltersState, next: string) {
    onChange({ ...filters, [key]: next })
  }

  const unitOptions = (
    filters.subject === activeSubjectId && activeSubjectUnits
      ? activeSubjectUnits
      : getUnitsForSubject(filters.subject)
  ).map((unit) => ({ value: unit, label: unit }))

  return (
    <section className="rounded-[20px] border border-border bg-card p-4 shadow-clay-sm sm:p-5">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={filters.search}
          onChange={(event) => update("search", event.target.value)}
          placeholder="Search questions, keywords, COs…"
          aria-label="Search questions"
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

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Select
          aria-label="Filter by subject"
          value={filters.subject}
          onValueChange={(next) => onChange({ ...filters, subject: next, unit: "" })}
          options={subjectOptions}
          placeholder="Subject"
        />
        <Select
          aria-label="Filter by unit"
          value={filters.unit}
          onValueChange={(next) => update("unit", next)}
          options={unitOptions}
          placeholder="Unit"
          disabled={!filters.subject}
        />
        <Select
          aria-label="Filter by Bloom level"
          value={filters.bloomLevel}
          onValueChange={(next) => update("bloomLevel", next)}
          options={BLOOM_LEVEL_OPTIONS}
          placeholder="Bloom Level"
        />
        <Select
          aria-label="Filter by difficulty"
          value={filters.difficulty}
          onValueChange={(next) => update("difficulty", next)}
          options={DIFFICULTY_OPTIONS}
          placeholder="Difficulty"
        />
        <Select
          aria-label="Filter by question type"
          value={filters.type}
          onValueChange={(next) => update("type", next)}
          options={QUESTION_TYPE_OPTIONS}
          placeholder="Question Type"
        />
        <Select
          aria-label="Filter by status"
          value={filters.status}
          onValueChange={(next) => update("status", next)}
          options={STATUS_OPTIONS}
          placeholder="Status"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <Select
          aria-label="Filter by verification status"
          value={filters.verificationStatus}
          onValueChange={(next) => update("verificationStatus", next)}
          options={VERIFICATION_OPTIONS}
          placeholder="Verification"
        />
        <Select
          aria-label="Filter by extraction status"
          value={filters.extractionStatus}
          onValueChange={(next) => update("extractionStatus", next)}
          options={EXTRACTION_STATUS_OPTIONS}
          placeholder="Extraction"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
        <p className="text-xs text-muted-foreground">
          Showing {resultCount} of {totalCount}{" "}
          {totalCount === 1 ? "question" : "questions"}
        </p>
        <button
          type="button"
          disabled={!isFiltering}
          onClick={() => onChange(EMPTY_FILTERS)}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset Filters
        </button>
      </div>
    </section>
  )
}
