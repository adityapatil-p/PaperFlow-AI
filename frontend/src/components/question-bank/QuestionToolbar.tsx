import { Download, Library, Plus, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"

export function QuestionToolbar({
  onAdd,
  onImport,
  onExport,
  onSearchPapers,
  canExport,
}: {
  onAdd: () => void
  onImport: () => void
  onExport: () => void
  onSearchPapers: () => void
  canExport: boolean
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Button variant="outline" onClick={onSearchPapers}>
        <Library className="size-4" aria-hidden="true" />
        Search Previous Year Papers
      </Button>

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
