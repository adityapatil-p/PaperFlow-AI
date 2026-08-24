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
        <div className="flex h-dvh overflow-hidden bg-background print:block print:h-auto print:overflow-visible">
          <div className="print:hidden">
            <Sidebar />
          </div>
          <div className="flex min-w-0 flex-1 flex-col print:block print:min-h-0">
            <div className="print:hidden">
              <Header onOpenMenu={() => setMobileOpen(true)} />
            </div>
            <main className="flex-1 overflow-y-auto print:overflow-visible">{children}</main>
          </div>
          <div className="print:hidden">
            <SidebarDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      </MotionConfig>
    </TooltipProvider>
  )
}
