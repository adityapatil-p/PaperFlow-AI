import type { ReactNode } from "react"
import { motion } from "framer-motion"

import { cn } from "@/lib/utils"

export function EmptyState({
  illustration,
  title,
  description,
  action,
  className,
}: {
  illustration?: ReactNode
  title: string
  description: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-16 text-center sm:py-20", className)}>
      {illustration ? (
        <div className="relative flex shrink-0 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 m-auto size-44 rounded-full bg-[radial-gradient(circle,rgb(109_93_246/0.1),transparent_70%)] blur-2xl"
          />
          <motion.div
            className="relative flex items-center justify-center"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            {illustration}
          </motion.div>
        </div>
      ) : null}
      <h3 className="mt-8 text-lg font-semibold tracking-tight text-foreground">{title}</h3>
      <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-8">{action}</div> : null}
    </div>
  )
}
