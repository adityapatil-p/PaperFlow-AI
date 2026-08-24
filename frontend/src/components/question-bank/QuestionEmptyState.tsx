import { motion } from "framer-motion"
import { Plus, RotateCcw, SearchX } from "lucide-react"

import allIllustration from "@/assets/images/question-bank/question-bank-empty.svg"
import filterIllustration from "@/assets/images/question-bank/question-filter-empty.svg"
import importIllustration from "@/assets/images/question-bank/question-import-empty.svg"
import searchIllustration from "@/assets/images/question-bank/question-search-empty.svg"
import { Button } from "@/components/ui/button"
import type { LucideIcon } from "lucide-react"

export type QuestionEmptyVariant = "all" | "search" | "filters" | "imported"

const VARIANTS: Record<
  QuestionEmptyVariant,
  { illustration: string; title: string; description: string; actionLabel?: string; actionIcon?: LucideIcon }
> = {
  all: {
    illustration: allIllustration,
    title: "No Questions Yet",
    description: "Start building your question repository for AI-powered paper generation.",
    actionLabel: "Add First Question",
    actionIcon: Plus,
  },
  search: {
    illustration: searchIllustration,
    title: "No Search Results",
    description:
      "We couldn't find any questions matching your search. Try different keywords or clear your search to see everything.",
    actionLabel: "Clear Search",
    actionIcon: SearchX,
  },
  filters: {
    illustration: filterIllustration,
    title: "No Filters Match",
    description:
      "No questions match your current filters. Try widening the subject, level or difficulty to see more results.",
    actionLabel: "Reset Filters",
    actionIcon: RotateCcw,
  },
  imported: {
    illustration: importIllustration,
    title: "No Imported Questions",
    description:
      "Papers you import from previous year searches will appear here as ready-to-review questions.",
  },
}

export function QuestionEmptyState({
  variant = "all",
  title,
  description,
  onAction,
  className,
}: {
  variant?: QuestionEmptyVariant
  title?: string
  description?: string
  onAction?: () => void
  className?: string
}) {
  const content = VARIANTS[variant]
  const ActionIcon = content.actionIcon

  return (
    <div
      className={`flex flex-col items-center rounded-[20px] border border-dashed border-border bg-card/60 px-6 py-16 text-center shadow-clay-sm sm:py-20 ${className ?? ""}`}
    >
      <div className="relative flex shrink-0 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 m-auto size-44 rounded-full bg-[radial-gradient(circle,rgb(109_93_246/0.12),transparent_70%)] blur-2xl"
        />
        <motion.div
          className="relative flex items-center justify-center"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <img
            src={content.illustration}
            alt=""
            aria-hidden="true"
            className="size-40 sm:size-44"
          />
        </motion.div>
      </div>
      <h3 className="mt-8 text-lg font-semibold tracking-tight text-foreground">
        {title ?? content.title}
      </h3>
      <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description ?? content.description}
      </p>
      {content.actionLabel && onAction && ActionIcon ? (
        <Button
          size="lg"
          className="mt-8 gap-2 shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/35"
          onClick={onAction}
        >
          <ActionIcon className="size-4" aria-hidden="true" />
          {content.actionLabel}
        </Button>
      ) : null}
    </div>
  )
}
