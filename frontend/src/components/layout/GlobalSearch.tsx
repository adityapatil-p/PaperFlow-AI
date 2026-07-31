import { Search } from "lucide-react"

import { Kbd } from "@/components/common/Kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export function GlobalSearch() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="mr-1 hidden h-9 w-52 items-center gap-2 rounded-full border border-border bg-card pl-3 pr-1.5 text-sm text-muted-foreground shadow-clay-sm outline-none transition-colors hover:border-primary/25 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 md:flex lg:w-72"
        >
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <span className="flex-1 truncate text-left text-[13px]">Search…</span>
          <Kbd>/</Kbd>
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">Global search</TooltipContent>
    </Tooltip>
  )
}
