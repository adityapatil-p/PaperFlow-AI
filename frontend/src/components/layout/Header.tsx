import { Menu } from "lucide-react"

import { Breadcrumb } from "@/components/layout/Breadcrumb"
import { CommandPaletteTrigger } from "@/components/layout/CommandPaletteTrigger"
import { GlobalSearch } from "@/components/layout/GlobalSearch"
import { NotificationButton } from "@/components/layout/NotificationButton"
import { ProfileMenu } from "@/components/layout/ProfileMenu"
import { WorkspaceSwitcher } from "@/components/layout/WorkspaceSwitcher"
import { Button } from "@/components/ui/button"

export function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-4 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full md:hidden"
        aria-label="Open menu"
        onClick={onOpenMenu}
      >
        <Menu className="size-[18px]" aria-hidden="true" />
      </Button>

      <WorkspaceSwitcher />
      <Breadcrumb />

      <div className="ml-auto flex items-center gap-2">
        <GlobalSearch />
        <NotificationButton />
        <CommandPaletteTrigger />
        <ProfileMenu />
      </div>
    </header>
  )
}
