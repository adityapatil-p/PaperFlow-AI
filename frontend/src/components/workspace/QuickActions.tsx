import { Database, FolderOpen, Plus, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"

export function QuickActions() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Button size="lg" className="w-full gap-2 sm:w-auto">
        <Plus className="size-4" aria-hidden="true" />
        New Question Paper
      </Button>
      <Button size="lg" variant="secondary" className="w-full gap-2 sm:w-auto">
        <Upload className="size-4" aria-hidden="true" />
        Upload Documents
      </Button>
      <Button size="lg" variant="ghost" className="w-full gap-2 sm:w-auto">
        <Database className="size-4" aria-hidden="true" />
        Question Bank
      </Button>
      <Button size="lg" variant="ghost" className="w-full gap-2 sm:w-auto">
        <FolderOpen className="size-4" aria-hidden="true" />
        Manage Subjects
      </Button>
    </div>
  )
}
