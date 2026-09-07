import { useNavigate } from "react-router-dom"
import { Database, ScrollText, Layers, ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"

const SECONDARY_ACTIONS = [
  {
    label: "Question Bank",
    description: "Browse and manage questions",
    icon: Database,
    to: "/workspace/question-bank",
    tone: "bg-success/10 text-success",
  },
  {
    label: "Previous Papers",
    description: "Past exam papers archive",
    icon: ScrollText,
    to: "/workspace/previous-papers",
    tone: "bg-blue-500/10 text-blue-600",
  },
  {
    label: "Blueprints",
    description: "Paper structure templates",
    icon: Layers,
    to: "/workspace/blueprint",
    tone: "bg-warning/10 text-warning",
  },
]

export function SecondaryActions() {
  const navigate = useNavigate()

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {SECONDARY_ACTIONS.map(({ to, icon: Icon, tone, ...action }) => (
        <button
          key={action.label}
          type="button"
          onClick={() => navigate(to)}
          className="group flex items-center gap-3 rounded-xl border border-border/70 bg-card p-4 text-left shadow-clay-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-clay focus-visible:ring-2 focus-visible:ring-ring/50 cursor-pointer"
        >
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-110",
              tone,
            )}
          >
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-foreground">{action.label}</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">{action.description}</span>
          </span>
          <ArrowRight
            className="size-4 shrink-0 text-muted-foreground opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100 group-hover:text-primary"
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  )
}
