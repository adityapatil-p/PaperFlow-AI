import * as React from "react"

import { cn } from "@/lib/utils"

export function Kbd({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <kbd
      className={cn(
        "inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-[7px] border border-border/70 bg-background px-1.5 font-sans text-[11px] font-semibold text-muted-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]",
        className,
      )}
    >
      {children}
    </kbd>
  )
}
