import { useCallback, useEffect, useMemo, useState } from "react"
import { ScrollText, Search } from "lucide-react"

import { useWorkspace } from "@/contexts/WorkspaceContext"
import { subjectLabel } from "@/lib/question-bank"
import {
  CNS_SEED_PAPERS,
  applyPaperFilters,
  EMPTY_PREVIOUS_PAPER_FILTERS,
  type PreviousPaper,
} from "@/lib/previous-papers"
import type { PreviousPaperFiltersState } from "@/components/previous-papers/PreviousPaperFilters"
import { PreviousPapersHero } from "@/components/previous-papers/PreviousPapersHero"
import { PreviousPaperCard } from "@/components/previous-papers/PreviousPaperCard"
import { PreviousPaperFilters } from "@/components/previous-papers/PreviousPaperFilters"
import { PreviousPaperDetail } from "@/components/previous-papers/PreviousPaperDetail"
import { EmptyState } from "@/components/workspace/EmptyState"

export function PreviousPapersPage() {
  const { activeSubject, selectedSubjectId } = useWorkspace()
  const [filters, setFilters] = useState<PreviousPaperFiltersState>(EMPTY_PREVIOUS_PAPER_FILTERS)
  const [selectedPaper, setSelectedPaper] = useState<PreviousPaper | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  // Filter papers by selected subject
  const subjectPapers = useMemo(() => {
    if (!selectedSubjectId) return CNS_SEED_PAPERS
    return CNS_SEED_PAPERS.filter(
      (p) => p.subjectId === selectedSubjectId || p.subject === selectedSubjectId,
    )
  }, [selectedSubjectId])

  // Apply all filters
  const filteredPapers = useMemo(() => {
    return applyPaperFilters(subjectPapers, {
      search: filters.search,
      institution: filters.institution,
      examType: filters.examType,
      session: filters.session,
      year: filters.year,
    })
  }, [subjectPapers, filters])

  const isFiltering = useMemo(() => {
    return (
      filters.search !== "" ||
      filters.institution !== "" ||
      filters.examType !== "" ||
      filters.session !== "" ||
      filters.year !== ""
    )
  }, [filters])

  const handleViewPaper = useCallback((paper: PreviousPaper) => {
    setSelectedPaper(paper)
    setDetailOpen(true)
  }, [])

  const handleCloseDetail = useCallback(() => {
    setDetailOpen(false)
    setSelectedPaper(null)
  }, [])

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <PreviousPapersHero />

      {/* Subject indicator */}
      {activeSubject && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="text-foreground font-medium">
            {activeSubject.name}
          </span>
          <span className="text-xs">·</span>
          <span>{activeSubject.code}</span>
          <span className="text-xs">·</span>
          <span>Semester {activeSubject.semester}</span>
        </div>
      )}

      {/* Filters */}
      <PreviousPaperFilters
        filters={filters}
        onChange={setFilters}
        papers={subjectPapers}
        resultCount={filteredPapers.length}
        totalCount={subjectPapers.length}
        isFiltering={isFiltering}
      />

      {/* Paper grid */}
      {filteredPapers.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPapers.map((paper) => (
            <PreviousPaperCard
              key={paper.id}
              paper={paper}
              onView={() => handleViewPaper(paper)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
            <ScrollText className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-5 text-base font-semibold tracking-tight text-foreground">
            No previous papers found
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {isFiltering
              ? "Try changing the institution, exam type, session, or year filters."
              : activeSubject
                ? `No papers available yet for ${activeSubject.name}. Papers will appear here once connected to the academic repository.`
                : "Select a subject to view previous papers."}
          </p>
        </div>
      )}

      {/* Paper detail modal */}
      <PreviousPaperDetail
        paper={selectedPaper}
        open={detailOpen}
        onClose={handleCloseDetail}
      />
    </div>
  )
}
