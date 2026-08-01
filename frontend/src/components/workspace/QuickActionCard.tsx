import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

export function QuickActionCard({
  label,
  description,
  src,
  tone,
  className,
  onClick,
}: {
  label: string
  description: string
  src: string
  tone: string
  className?: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex h-full flex-col items-start gap-6 overflow-hidden rounded-2xl border border-border bg-card p-6 text-left shadow-clay-sm outline-none transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary/25 hover:shadow-clay focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.98] cursor-pointer",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.05] via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <span
        className={cn(
          "relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl transition-transform duration-300 ease-out group-hover:scale-110",
          tone,
        )}
      >
        <img src={src} alt="" className="size-12" aria-hidden="true" />
      </span>
      <span className="relative flex-1">
        <span className="block text-sm font-semibold tracking-tight text-foreground">{label}</span>
        <span className="mt-1.5 block text-xs leading-relaxed text-muted-foreground">
          {description}
        </span>
      </span>
      <ArrowUpRight
        className="absolute right-5 top-5 size-4 -translate-x-0.5 -translate-y-0.5 text-muted-foreground opacity-0 transition-all duration-300 ease-out group-hover:-translate-x-0 group-hover:-translate-y-0 group-hover:opacity-100 group-hover:text-primary"
        aria-hidden="true"
      />
    </button>
  )
}
