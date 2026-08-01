import { Search } from "lucide-react"

import { Kbd } from "@/components/common/Kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export function GlobalSearch() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="mr-1 hidden h-10 w-52 items-center gap-2.5 rounded-full border border-border/70 bg-muted/40 pl-4 pr-1.5 text-sm text-muted-foreground outline-none transition-all duration-200 hover:border-primary/25 hover:bg-card hover:text-foreground focus-visible:border-ring focus-visible:bg-card focus-visible:shadow-[0_0_0_4px_rgb(109_93_246/0.12)] focus-visible:ring-0 md:flex lg:w-72 cursor-pointer"
        >
          <Search className="size-[18px] shrink-0" aria-hidden="true" />
          <span className="flex-1 truncate text-left text-[13px]">Search…</span>
          <Kbd>/</Kbd>
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">Global search</TooltipContent>
    </Tooltip>
  )
}
