import { ScrollText } from "lucide-react"

import { SectionCard } from "@/components/workspace/SectionCard"
import { EmptyState } from "@/components/workspace/EmptyState"

export function PreviousPapersPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <SectionCard icon={ScrollText} title="Previous Papers">
        <EmptyState
          title="Previous papers archive"
          description="Past exam papers will be available here once connected to the academic repository."
        />
      </SectionCard>
    </div>
  )
}
