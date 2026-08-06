import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function QuestionTag({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: ReactNode
  tone?: "neutral" | "primary" | "success" | "warning" | "danger"
  dot?: boolean
  className?: string
}) {
  const toneClasses = {
    neutral: "bg-muted text-muted-foreground",
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    danger: "bg-destructive/10 text-destructive",
  } as const

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        toneClasses[tone],
        className,
      )}
    >
      {dot ? <span className="size-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
