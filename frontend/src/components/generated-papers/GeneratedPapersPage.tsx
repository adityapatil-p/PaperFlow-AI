import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Loader2 } from "lucide-react"

import {
  filterGeneratedPapers,
  type GeneratedPaperFiltersState,
  type GeneratedPaperRecord,
} from "@/lib/generated-papers"
import { Button } from "@/components/ui/button"
import { GeneratedPaperCard } from "@/components/generated-papers/GeneratedPaperCard"
import { GeneratedPapersFilters } from "@/components/generated-papers/GeneratedPapersFilters"
import { GeneratedPapersHero } from "@/components/generated-papers/GeneratedPapersHero"
import { apiListGeneratedPapers, type GeneratedPaperData } from "@/lib/api"
import { useWorkspace } from "@/contexts/WorkspaceContext"

function mapApiPaper(paper: GeneratedPaperData): GeneratedPaperRecord {
  return {
    id: paper._id,
    name: `Paper ${paper.set} - ${new Date(paper.createdAt).toLocaleDateString()}`,
    subject: paper.subjectId,
    createdAt: paper.createdAt,
    marks: paper.totalMarks,
    sets: [paper.set] as ("A" | "B" | "C")[],
    status: "ready",
    patternValue: "",
    isDemo: false,
  }
}

export function GeneratedPapersPage() {
  const navigate = useNavigate()
  const { selectedSubjectId } = useWorkspace()

  const [records, setRecords] = useState<GeneratedPaperRecord[]>([])
  const [filters, setFilters] = useState<GeneratedPaperFiltersState>({
    subject: "",
    status: "",
    set: "",
    search: "",
  })
  const [confirmDelete, setConfirmDelete] = useState<GeneratedPaperRecord | null>(null)
  const [loading, setLoading] = useState(true)

  const loadPapers = async () => {
    if (!selectedSubjectId) return
    setLoading(true)
    try {
      const response = await apiListGeneratedPapers(selectedSubjectId)
      setRecords(response.papers.map(mapApiPaper))
    } catch (err) {
      console.error("Failed to load generated papers:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPapers()
  }, [selectedSubjectId])

  const filtered = useMemo(
    () => filterGeneratedPapers(records, filters),
    [records, filters],
  )
  const isFiltering = Object.values(filters).some(Boolean)

  function handleConfirmDelete() {
    if (!confirmDelete) return
    setRecords((current) => current.filter((entry) => entry.id !== confirmDelete.id))
    setConfirmDelete(null)
  }

  function handleEdit(record: GeneratedPaperRecord) {
    navigate(`/workspace/generated-papers/${record.id}`)
  }

  return (
    <div className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <GeneratedPapersHero
        totalPapers={records.length}
        readyPapers={records.filter((record) => record.status === "ready").length}
      />

      <div className="space-y-4">
        <GeneratedPapersFilters
          filters={filters}
          onChange={setFilters}
          resultCount={filtered.length}
          totalCount={records.length}
          isFiltering={isFiltering}
        />
      </div>

      <div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
            <span className="ml-3 text-sm text-muted-foreground">Loading generated papers...</span>
          </div>
        ) : records.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((record) => (
              <GeneratedPaperCard
                key={record.id}
                record={record}
                onPreview={() => handleEdit(record)}
                onDuplicate={() => {}}
                onDelete={() => setConfirmDelete(record)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
            </span>
            <h3 className="mt-5 text-base font-semibold tracking-tight text-foreground">
              No Generated Papers Yet
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Generate your first question paper from a locked blueprint — it will appear here for review, download and duplication.
            </p>
            <button
              onClick={() => navigate("/workspace/generate-paper")}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Generate Paper
            </button>
          </div>
        )}
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="mx-4 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-lg">
            <h3 className="text-base font-semibold text-foreground">Delete Paper</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              This will permanently remove the paper from your library.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <Button variant="secondary" onClick={() => setConfirmDelete(null)}>Cancel</Button>
              <Button variant="destructive" onClick={handleConfirmDelete}>Delete Paper</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
