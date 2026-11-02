import { useState } from "react"
import { Download, Library, Plus, Upload, X, CheckCheck, ClipboardCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"

export function QuestionToolbar({
  onAdd,
  onImport,
  onExport,
  onSearchPapers,
  onReviewExtractions,
  canExport,
  selectedCount,
  selectedMarks,
  onClearSelection,
  selectedSubjectId,
  onBulkApproveVerify,
  pendingExtractionsCount,
}: {
  onAdd: () => void
  onImport: () => void
  onExport: () => void
  onSearchPapers: () => void
  onReviewExtractions?: () => void
  canExport: boolean
  selectedCount?: number
  selectedMarks?: number
  onClearSelection?: () => void
  selectedSubjectId?: string
  onBulkApproveVerify?: () => void
  pendingExtractionsCount?: number
}) {
  const [confirmOpen, setConfirmOpen] = useState(false)

  const handleBulkClick = () => {
    if (onBulkApproveVerify) setConfirmOpen(true)
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Button variant="outline" onClick={onSearchPapers}>
        <Library className="size-4" aria-hidden="true" />
        Search Previous Year Papers
      </Button>

      {selectedSubjectId && (
        <Button variant="outline" onClick={handleBulkClick}>
          <CheckCheck className="size-4" aria-hidden="true" />
          Approve & Verify All
        </Button>
      )}

      {pendingExtractionsCount && pendingExtractionsCount > 0 && onReviewExtractions && (
        <Button variant="outline" onClick={onReviewExtractions} className="gap-1.5">
          <ClipboardCheck className="size-4" aria-hidden="true" />
          Review Extractions ({pendingExtractionsCount})
        </Button>
      )}

      {selectedCount && selectedCount > 0 ? (
        <div className="flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3.5 py-1.5 text-xs font-medium text-primary">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
          {selectedCount} selected · {selectedMarks} marks
          {onClearSelection ? (
            <button
              type="button"
              onClick={onClearSelection}
              aria-label="Clear selection"
              className="ml-1 grid size-4 place-items-center rounded-full text-primary/60 transition-colors hover:bg-primary/10 hover:text-primary"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="ml-auto flex flex-wrap items-center gap-2.5">
        <Button variant="outline" onClick={onExport} disabled={!canExport}>
          <Download className="size-4" aria-hidden="true" />
          Export
        </Button>
        <Button variant="outline" onClick={onImport}>
          <Upload className="size-4" aria-hidden="true" />
          Import Questions
        </Button>
        <Button
          onClick={onAdd}
          className="shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/35"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add Question
        </Button>
      </div>

      {confirmOpen && (
        <Modal open={confirmOpen} onOpenChange={setConfirmOpen} title="Approve & Verify All Questions" description={`This will approve and verify all imported questions for the selected subject. This action cannot be undone.`}>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => { onBulkApproveVerify?.(); setConfirmOpen(false); }}>
              Approve & Verify All
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}
