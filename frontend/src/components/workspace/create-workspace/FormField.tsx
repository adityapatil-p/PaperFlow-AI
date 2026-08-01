import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function FormField({
  label,
  required,
  hint,
  error,
  htmlFor,
  className,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  error?: string
  htmlFor?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="text-[13px] font-medium text-foreground"
      >
        {label}
        {required ? <span className="ml-0.5 text-primary">*</span> : null}
      </label>
      {children}
      {hint ? (
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="text-[11px] font-medium text-destructive">{error}</p>
      ) : null}
    </div>
  )
}
