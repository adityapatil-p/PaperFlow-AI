import { FileText } from "lucide-react"

import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#8b7df9] to-[#5b4be0] shadow-clay-sm",
        className,
      )}
    >
      <FileText className="size-4 text-white" strokeWidth={2.2} />
    </span>
  )
}
