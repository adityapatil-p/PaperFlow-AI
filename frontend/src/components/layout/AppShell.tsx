import { useState } from "react"
import { MotionConfig } from "framer-motion"

import { Header } from "@/components/layout/Header"
import { Sidebar, SidebarDrawer } from "@/components/layout/Sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <TooltipProvider delayDuration={200}>
      <MotionConfig reducedMotion="user">
        <div className="flex h-dvh overflow-hidden bg-background">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header onOpenMenu={() => setMobileOpen(true)} />
            <main className="flex-1 overflow-y-auto">{children}</main>
          </div>
          <SidebarDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
        </div>
      </MotionConfig>
    </TooltipProvider>
  )
}
