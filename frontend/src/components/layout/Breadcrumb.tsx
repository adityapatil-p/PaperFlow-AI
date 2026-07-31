import { ChevronRight, Home } from "lucide-react"

export function Breadcrumb() {
  return (
    <nav
      aria-label="Breadcrumb"
      className="ml-1 hidden items-center gap-1.5 text-[13px] sm:flex"
    >
      <Home className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <ChevronRight className="size-3.5 text-muted-foreground/50" aria-hidden="true" />
      <span className="font-medium text-muted-foreground">Workspaces</span>
    </nav>
  )
}
