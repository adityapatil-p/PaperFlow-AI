import { ChevronsUpDown, LayoutGrid, Plus, Check } from "lucide-react"
import { useNavigate } from "react-router-dom"

import { useWorkspace } from "@/contexts/WorkspaceContext"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function WorkspaceSwitcher() {
  const navigate = useNavigate()
  const { workspaces, activeWorkspace, selectWorkspace } = useWorkspace()

  function handleSelect(id: string) {
    selectWorkspace(id)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Workspace switcher"
          className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 cursor-pointer"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
            <LayoutGrid className="size-4" aria-hidden="true" />
          </span>
          <span className="hidden sm:inline max-w-[160px] truncate">
            {activeWorkspace?.name ?? "Select a workspace"}
          </span>
          <ChevronsUpDown className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-y-px" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={8} className="w-64">
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {workspaces.length === 0 ? (
          <DropdownMenuItem
            onSelect={() => navigate("/workspace/create")}
            className="gap-2"
          >
            <Plus className="size-4" aria-hidden="true" />
            Create your first workspace
          </DropdownMenuItem>
        ) : (
          workspaces.map((ws) => (
            <DropdownMenuItem
              key={ws._id}
              onSelect={() => handleSelect(ws._id)}
              className="gap-2"
            >
              {activeWorkspace?._id === ws._id ? (
                <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
              ) : (
                <span className="size-4 shrink-0" />
              )}
              <span className="truncate">{ws.name}</span>
            </DropdownMenuItem>
          ))
        )}
        {workspaces.length > 0 ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => navigate("/workspace/create")}
              className="gap-2"
            >
              <Plus className="size-4" aria-hidden="true" />
              New workspace
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
