import { Download, Library, Plus, Upload, X } from "lucide-react"

import { Button } from "@/components/ui/button"

export function QuestionToolbar({
  onAdd,
  onImport,
  onExport,
  onSearchPapers,
  canExport,
  selectedCount,
  selectedMarks,
  onClearSelection,
}: {
  onAdd: () => void
  onImport: () => void
  onExport: () => void
  onSearchPapers: () => void
  canExport: boolean
  selectedCount?: number
  selectedMarks?: number
  onClearSelection?: () => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Button variant="outline" onClick={onSearchPapers}>
        <Library className="size-4" aria-hidden="true" />
        Search Previous Year Papers
      </Button>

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
    </div>
  )
}
