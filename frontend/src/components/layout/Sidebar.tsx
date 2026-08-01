import { useEffect, useRef } from "react"
import { Link, useLocation } from "react-router-dom"
import { GraduationCap, X } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"

import { Logo } from "@/components/common/Logo"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { NAV_ITEMS } from "@/lib/navigation"
import { cn } from "@/lib/utils"
import { useMediaQuery } from "@/hooks/use-media-query"

function SidebarBrand({ rail }: { rail: boolean }) {
  return (
    <div className={cn("flex items-center gap-3 px-2 py-2.5", rail && "justify-center px-0")}>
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
  const { pathname } = useLocation()

  return (
    <nav aria-label="Primary" className="mt-7 flex-1 space-y-1.5">
      {NAV_ITEMS.map((item) => {
        const isActive = item.to
          ? pathname === item.to || (item.to !== "/workspace" && pathname.startsWith(`${item.to}/`))
          : item.isActive

        const className = cn(
          "group relative flex w-full items-center gap-3.5 rounded-xl text-[13px] font-medium outline-none transition-[background-color,color,box-shadow,transform] duration-200 focus-visible:ring-2 focus-visible:ring-ring/40 active:scale-[0.98] cursor-pointer",
          rail ? "justify-center px-0 py-3" : "px-3.5 py-2.5",
          isActive
            ? "bg-primary/10 text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.7)]"
            : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
        )

        const content = (
          <>
            <item.icon
              className={cn("size-[22px] shrink-0 transition-transform duration-200 group-hover:scale-110", isActive && "text-primary")}
              strokeWidth={isActive ? 2.25 : 1.9}
              aria-hidden="true"
            />
            {!rail && (
              <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                {item.label}
              </span>
            )}
            {isActive && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute size-1.5 rounded-full bg-primary",
                  rail ? "right-2.5 top-2.5" : "right-3.5",
                )}
              />
            )}
          </>
        )

        const element = item.to ? (
          <Link to={item.to} aria-current={isActive ? "page" : undefined} className={className}>
            {content}
          </Link>
        ) : (
          <button
            type="button"
            aria-current={isActive ? "page" : undefined}
            className={className}
          >
            {content}
          </button>
        )

        if (rail) {
          return (
            <Tooltip key={item.label}>
              <TooltipTrigger asChild>{element}</TooltipTrigger>
              <TooltipContent side="right" sideOffset={10}>
                {item.label}
              </TooltipContent>
            </Tooltip>
          )
        }

        return <div key={item.label}>{element}</div>
      })}
    </nav>
  )
}

function SidebarFooter({ rail }: { rail: boolean }) {
  if (rail) return null

  return (
    <div className="mt-6 border-t border-border/70 pt-4">
      <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/40 px-3 py-2.5 transition-colors duration-200 hover:bg-muted/60">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <GraduationCap className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[13px] font-semibold tracking-tight text-foreground">
            Final Year Project
          </p>
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">Foundation build</p>
        </div>
      </div>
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
          rail ? "w-21" : "w-64",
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
  const panelRef = useRef<HTMLDivElement>(null)
  const lastActiveRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return

    lastActiveRef.current = document.activeElement as HTMLElement | null
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose()
        return
      }

      if (event.key !== "Tab") return

      const panel = panelRef.current
      if (!panel) return

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [role="button"], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null)

      if (focusable.length === 0) {
        event.preventDefault()
        closeButtonRef.current?.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement as HTMLElement | null

      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open, onClose])

  useEffect(() => {
    if (open) return
    lastActiveRef.current?.focus()
    lastActiveRef.current = null
  }, [open])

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
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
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
