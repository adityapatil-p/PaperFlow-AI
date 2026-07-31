import { ChevronsUpDown, LayoutGrid } from "lucide-react"

export function WorkspaceSwitcher() {
  return (
    <button
      type="button"
      aria-label="Workspace switcher"
      className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <LayoutGrid className="size-3.5" aria-hidden="true" />
      </span>
      <span className="hidden sm:inline">Select a workspace</span>
      <ChevronsUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
    </button>
  )
}
