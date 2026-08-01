import { LogOut, Settings, SlidersHorizontal, User } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ProfileMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full transition-all hover:bg-transparent focus-visible:ring-2 focus-visible:ring-ring/40"
          aria-label="Profile menu"
        >
          <Avatar className="size-9 ring-1 ring-border/60 transition-shadow hover:ring-primary/40">
            <AvatarFallback className="bg-primary/10 text-primary">
              <User className="size-[18px]" aria-hidden="true" />
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-60 rounded-xl border-border/70 bg-popover/75 backdrop-blur-xl"
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-2.5">
            <Avatar className="size-9">
              <AvatarFallback className="bg-primary/10 text-primary">
                <User className="size-4" aria-hidden="true" />
              </AvatarFallback>
            </Avatar>
            <div className="leading-tight">
              <p className="text-sm font-medium text-foreground">Faculty account</p>
              <p className="text-xs text-muted-foreground">Signed in</p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Settings className="size-4" aria-hidden="true" />
          Account settings
        </DropdownMenuItem>
        <DropdownMenuItem>
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Preferences
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive focus:text-destructive">
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
