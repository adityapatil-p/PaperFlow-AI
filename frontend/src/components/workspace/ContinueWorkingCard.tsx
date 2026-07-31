import { Plus } from "lucide-react"

import { WorkspaceIllustration } from "@/components/common/WorkspaceIllustration"
import { Button } from "@/components/ui/button"

export function ContinueWorkingCard() {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-clay-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-clay">
      <div className="mx-auto flex w-full max-w-xl flex-col items-center px-6 py-14 text-center sm:py-16">
        <WorkspaceIllustration />
        <h2 className="mt-8 text-xl font-semibold tracking-tight text-foreground">
          No recent work
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Create your first paper to continue here.
        </p>
        <Button size="lg" className="mt-7 gap-2">
          <Plus className="size-4" aria-hidden="true" />
          Create Paper
        </Button>
      </div>
    </section>
  )
}
