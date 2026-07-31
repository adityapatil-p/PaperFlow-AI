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
        "bg-muted text-muted-foreground inline-flex h-5 min-w-5 items-center justify-center rounded border border-border px-1.5 font-sans text-[10px] font-medium",
        className,
      )}
    >
      {children}
    </kbd>
  )
}
