import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export function FormSection({
  icon: Icon,
  title,
  description,
  step,
  children,
  className,
}: {
  icon?: LucideIcon
  title: string
  description?: string
  step?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "rounded-[20px] border border-border bg-card shadow-clay-sm",
        className,
      )}
    >
      <header className="flex items-start gap-3.5 border-b border-border/60 px-6 py-5 sm:px-7">
        {Icon ? (
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {step ? (
          <span className="ml-auto inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full bg-secondary px-2 text-[11px] font-semibold tabular-nums text-muted-foreground">
            {step}
          </span>
        ) : null}
      </header>
      <div className="p-6 sm:p-7">{children}</div>
    </section>
  )
}
