import { motion } from "framer-motion"

import { cn } from "@/lib/utils"
import { BLOOM_LEVEL_OPTIONS, BLOOM_TONE, type BloomLevel } from "@/lib/question-bank"
import { BLOOM_BAR, type BloomMapping } from "@/lib/bloom-mapping"

export function BloomDistribution({
  mappings,
}: {
  mappings: BloomMapping[]
}) {
  const total = mappings.length
  const counts = BLOOM_LEVEL_OPTIONS.reduce<Record<BloomLevel, number>>((acc, option) => {
    acc[option.value as BloomLevel] = mappings.filter(
      (mapping) => mapping.suggestedBloom === option.value,
    ).length
    return acc
  }, {} as Record<BloomLevel, number>)

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Bloom Distribution
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Coverage across all six cognitive levels of Bloom's Taxonomy.
          </p>
        </div>
        <span className="text-[11px] font-medium text-muted-foreground">
          based on {total} {total === 1 ? "mapping" : "mappings"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {BLOOM_LEVEL_OPTIONS.map((option) => {
          const level = option.value as BloomLevel
          const count = counts[level]
          const percent = total > 0 ? Math.round((count / total) * 100) : 0
          return (
            <div
              key={option.value}
              className="rounded-2xl border border-border bg-card p-4 shadow-clay-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-clay"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-foreground">{option.label}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                    BLOOM_TONE[level],
                  )}
                >
                  {count}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <motion.span
                  className={cn("block h-full rounded-full", BLOOM_BAR[level])}
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              </div>
              <p className="mt-2 text-[11px] font-semibold tabular-nums text-muted-foreground">
                {percent}% of mappings
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
