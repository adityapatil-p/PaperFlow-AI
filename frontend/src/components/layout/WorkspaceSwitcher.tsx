import { ChevronsUpDown, LayoutGrid } from "lucide-react"

export function WorkspaceSwitcher() {
  return (
    <button
      type="button"
      aria-label="Workspace switcher"
      className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 cursor-pointer"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
        <LayoutGrid className="size-4" aria-hidden="true" />
      </span>
      <span className="hidden sm:inline">Select a workspace</span>
      <ChevronsUpDown className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-y-px" aria-hidden="true" />
    </button>
  )
}
