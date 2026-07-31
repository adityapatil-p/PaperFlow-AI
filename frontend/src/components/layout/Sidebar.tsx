import { useEffect, useRef } from "react"
import { X } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"

import { Logo } from "@/components/common/Logo"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { NAV_ITEMS } from "@/lib/navigation"
import { cn } from "@/lib/utils"
import { useMediaQuery } from "@/hooks/use-media-query"

function SidebarBrand({ rail }: { rail: boolean }) {
  return (
    <div className={cn("flex items-center gap-3 px-2 py-1.5", rail && "justify-center px-0")}>
      <Logo />
      {!rail && (
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-tight text-foreground">PaperFlow</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Question Paper Studio</p>
        </div>
      )}
    </div>
  )
}

function SidebarNav({ rail }: { rail: boolean }) {
  return (
    <nav aria-label="Primary" className="mt-6 flex-1 space-y-1">
      {NAV_ITEMS.map((item) => {
        const button = (
          <button
            type="button"
            aria-current={item.isActive ? "page" : undefined}
            className={cn(
              "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50",
              rail ? "justify-center px-0" : "justify-start",
              item.isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <item.icon className="size-4 shrink-0" strokeWidth={item.isActive ? 2.2 : 2} aria-hidden="true" />
            {!rail && <span>{item.label}</span>}
            {item.isActive && (
              <span
                aria-hidden="true"
                className={cn("absolute size-1.5 rounded-full bg-primary", rail ? "right-1.5 top-1.5" : "right-3")}
              />
            )}
          </button>
        )

        if (rail) {
          return (
            <Tooltip key={item.label}>
              <TooltipTrigger asChild>{button}</TooltipTrigger>
              <TooltipContent side="right" sideOffset={10}>
                {item.label}
              </TooltipContent>
            </Tooltip>
          )
        }

        return <div key={item.label}>{button}</div>
      })}
    </nav>
  )
}

function SidebarFooter({ rail }: { rail: boolean }) {
  if (rail) return null

  return (
    <div className="mt-4 border-t border-border/70 pt-3">
      <p className="px-2 text-[11px] leading-relaxed text-muted-foreground">
        Final Year Major Project · Foundation build
      </p>
    </div>
  )
}

export function Sidebar() {
  const isLg = useMediaQuery("(min-width: 1024px)")
  const rail = !isLg

  return (
    <aside className="hidden h-full shrink-0 p-3 md:block">
      <div
        className={cn(
          "flex h-full flex-col rounded-2xl border border-border bg-card p-3 shadow-clay transition-[width] duration-300",
          rail ? "w-19" : "w-64",
        )}
      >
        <SidebarBrand rail={rail} />
        <SidebarNav rail={rail} />
        <SidebarFooter rail={rail} />
      </div>
    </aside>
  )
}

export function SidebarDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="md:hidden">
          <motion.div
            className="fixed inset-0 z-40 bg-foreground/15 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            className="fixed inset-y-0 left-0 z-50 w-72 p-3"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
          >
            <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-3 shadow-clay">
              <div className="flex items-center justify-between gap-2">
                <SidebarBrand rail={false} />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close menu"
                  className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <SidebarNav rail={false} />
              <SidebarFooter rail={false} />
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
