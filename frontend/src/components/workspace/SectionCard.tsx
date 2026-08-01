import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type SectionTone = "primary" | "success" | "warning" | "neutral"

const TONE_STYLES: Record<SectionTone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  neutral: "bg-muted text-muted-foreground",
}

export function SectionCard({
  icon: Icon,
  title,
  action,
  children,
  tone = "primary",
  className,
}: {
  icon?: LucideIcon
  title: string
  action?: ReactNode
  children: ReactNode
  tone?: SectionTone
  className?: string
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-[20px] border border-border bg-card shadow-clay-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-border/80 hover:shadow-clay",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-4 border-b border-border/60 px-6 py-5">
        <div className="flex min-w-0 items-center gap-3">
          {Icon ? (
            <span
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded-xl transition-transform duration-200",
                TONE_STYLES[tone],
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
          ) : null}
          <h2 className="truncate text-base font-semibold tracking-tight text-foreground">
            {title}
          </h2>
        </div>
        {action}
      </header>
      <div className="p-7">{children}</div>
    </section>
  )
}
