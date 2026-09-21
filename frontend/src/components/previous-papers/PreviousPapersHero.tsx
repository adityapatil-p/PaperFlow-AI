import { ScrollText } from "lucide-react"

import { cn } from "@/lib/utils"

export function PreviousPapersHero() {
  return (
    <section className="relative overflow-hidden rounded-[20px] border border-border bg-card shadow-clay-sm">
      <div className="relative z-10 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <ScrollText className="size-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Previous Papers
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              View and explore previously conducted question papers.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
