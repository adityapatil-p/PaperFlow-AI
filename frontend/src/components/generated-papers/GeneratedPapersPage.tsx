import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, type Variants } from "framer-motion"
import { TriangleAlert } from "lucide-react"

import {
  EMPTY_GENERATED_PAPER_FILTERS,
  GENERATED_PAPER_SEED,
  downloadRecord,
  filterGeneratedPapers,
  type GeneratedPaperFiltersState,
  type GeneratedPaperRecord,
} from "@/lib/generated-papers"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { QuestionEmptyState } from "@/components/question-bank/QuestionEmptyState"
import { GeneratedPaperCard } from "@/components/generated-papers/GeneratedPaperCard"
import { GeneratedPapersFilters } from "@/components/generated-papers/GeneratedPapersFilters"
import { GeneratedPapersHero } from "@/components/generated-papers/GeneratedPapersHero"
import { GeneratedPaperPreviewModal } from "@/components/generated-papers/GeneratedPaperPreviewModal"

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

export function GeneratedPapersPage() {
  const navigate = useNavigate()

  // Filter out demo records - only show real generated papers
  const initialRecords = GENERATED_PAPER_SEED.filter((r) => !r.isDemo)
  const [records, setRecords] = useState<GeneratedPaperRecord[]>(initialRecords)
  const [filters, setFilters] = useState<GeneratedPaperFiltersState>(
    EMPTY_GENERATED_PAPER_FILTERS,
  )
  const [previewing, setPreviewing] = useState<GeneratedPaperRecord | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<GeneratedPaperRecord | null>(null)

  const filtered = useMemo(
    () => filterGeneratedPapers(records, filters),
    [records, filters],
  )
  const isFiltering = Object.values(filters).some(Boolean)

  const emptyVariant: "all" | "search" | "filters" =
    records.length === 0 ? "all" : filters.search ? "search" : isFiltering ? "filters" : "all"

  const emptyAction =
    emptyVariant === "all"
      ? () => navigate("/workspace/generate-paper")
      : emptyVariant === "search"
        ? () => setFilters((current) => ({ ...current, search: "" }))
        : () => setFilters(EMPTY_GENERATED_PAPER_FILTERS)

  function handleDuplicate(record: GeneratedPaperRecord) {
    const copy: GeneratedPaperRecord = {
      ...record,
      id: crypto.randomUUID(),
      name: `${record.name} (Copy)`,
      status: "draft",
      createdAt: today(),
    }
    setRecords((current) => [copy, ...current])
  }

  function handleConfirmDelete() {
    if (!confirmDelete) return
    setRecords((current) => current.filter((entry) => entry.id !== confirmDelete.id))
    setPreviewing((current) => (current?.id === confirmDelete.id ? null : current))
    setConfirmDelete(null)
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
    >
      <motion.div variants={item}>
        <GeneratedPapersHero
          totalPapers={records.length}
          readyPapers={records.filter((record) => record.status === "ready").length}
        />
      </motion.div>

      <motion.div variants={item}>
        <GeneratedPapersFilters
          filters={filters}
          onChange={setFilters}
          resultCount={filtered.length}
          totalCount={records.length}
          isFiltering={isFiltering}
        />
      </motion.div>

      <motion.div variants={item}>
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((record) => (
              <GeneratedPaperCard
                key={record.id}
                record={record}
                onPreview={() => setPreviewing(record)}
                onDownload={() => downloadRecord(record, record.sets[0] ?? "A")}
                onDuplicate={() => handleDuplicate(record)}
                onDelete={() => setConfirmDelete(record)}
              />
            ))}
          </div>
        ) : (
          <QuestionEmptyState
            variant={emptyVariant}
            title={
              emptyVariant === "all"
                ? "No Generated Papers Yet"
                : emptyVariant === "search"
                  ? "No Papers Match Your Search"
                  : "No Papers Match Your Filters"
            }
            description={
              emptyVariant === "all"
                ? "Generate your first question paper from a locked blueprint — it will appear here for review, download and duplication."
                : emptyVariant === "search"
                  ? "We couldn't find any papers matching your search. Try different keywords or clear the search."
                  : "No papers match your current filters. Try widening the subject, status or set."
            }
            onAction={emptyAction}
          />
        )}
      </motion.div>

      <GeneratedPaperPreviewModal
        record={previewing}
        onOpenChange={(open) => {
          if (!open) setPreviewing(null)
        }}
      />

      <Modal
        open={confirmDelete !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmDelete(null)
        }}
        title="Delete Paper"
        description="This will permanently remove the paper from your library."
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleConfirmDelete}>
              Delete Paper
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/[0.04] px-4 py-3.5">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">
              “{confirmDelete ? confirmDelete.name : ""}”
            </span>
            ? This action cannot be undone.
          </p>
        </div>
      </Modal>
    </motion.div>
  )
}
