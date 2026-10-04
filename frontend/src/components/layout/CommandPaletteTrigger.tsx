import { Command } from "lucide-react"

import { Kbd } from "@/components/common/Kbd"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useCommandPalette } from "@/components/command-palette/CommandPaletteContext"

export function CommandPaletteTrigger() {
  const { togglePalette } = useCommandPalette()

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" aria-label="Open command palette" className="gap-2 rounded-full px-3" onClick={togglePalette}>
          <Command className="size-[18px]" aria-hidden="true" />
          <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">Command palette</TooltipContent>
    </Tooltip>
  )
}
