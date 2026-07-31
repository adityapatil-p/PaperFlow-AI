import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function SectionCard({
  title,
  action,
  children,
  className,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-card shadow-clay-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-clay",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-4 border-b border-border/70 px-5 py-4">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">{title}</h2>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  )
}
