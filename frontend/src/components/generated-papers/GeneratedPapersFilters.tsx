import { RotateCcw, Search, X } from "lucide-react"

import { SUBJECT_OPTIONS } from "@/lib/question-bank"
import {
  EMPTY_GENERATED_PAPER_FILTERS,
  GENERATED_PAPER_SET_OPTIONS,
  GENERATED_PAPER_STATUS_OPTIONS,
  type GeneratedPaperFiltersState,
} from "@/lib/generated-papers"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"

export function GeneratedPapersFilters({
  filters,
  onChange,
  resultCount,
  totalCount,
  isFiltering,
}: {
  filters: GeneratedPaperFiltersState
  onChange: (next: GeneratedPaperFiltersState) => void
  resultCount: number
  totalCount: number
  isFiltering: boolean
}) {
  function update(key: keyof GeneratedPaperFiltersState, next: string) {
    onChange({ ...filters, [key]: next })
  }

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
          placeholder="Search papers by name or subject…"
          aria-label="Search generated papers"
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

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <Select
          aria-label="Filter by subject"
          value={filters.subject}
          onValueChange={(next) => update("subject", next)}
          options={SUBJECT_OPTIONS}
          placeholder="Subject"
        />
        <Select
          aria-label="Filter by status"
          value={filters.status}
          onValueChange={(next) => update("status", next)}
          options={GENERATED_PAPER_STATUS_OPTIONS}
          placeholder="Status"
        />
        <Select
          aria-label="Filter by set"
          value={filters.set}
          onValueChange={(next) => update("set", next)}
          options={GENERATED_PAPER_SET_OPTIONS}
          placeholder="Set"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
        <p className="text-xs text-muted-foreground">
          Showing {resultCount} of {totalCount} {totalCount === 1 ? "paper" : "papers"}
        </p>
        <button
          type="button"
          disabled={!isFiltering}
          onClick={() => onChange(EMPTY_GENERATED_PAPER_FILTERS)}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset Filters
        </button>
      </div>
    </section>
  )
}
