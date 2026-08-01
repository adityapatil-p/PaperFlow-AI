import { Activity } from "lucide-react"

import activity from "@/assets/images/illustrations/activity.svg"
import { EmptyState } from "@/components/workspace/EmptyState"
import { SectionCard } from "@/components/workspace/SectionCard"

export interface ActivityItem {
  id: string
  title: string
  description: string
  timestamp: string
}

export function RecentActivity({ items = [] }: { items?: ActivityItem[] }) {
  return (
    <SectionCard icon={Activity} title="Recent Activity">
      {items.length === 0 ? (
        <EmptyState
          illustration={
            <img src={activity} alt="" className="size-32 sm:size-36" aria-hidden="true" />
          }
          title="No activity yet"
          description="Your recent actions will appear here."
        />
      ) : (
        <ol>
          {items.map((item, index) => (
            <li key={item.id} className="relative flex gap-4 pb-6 last:pb-0">
              <div className="flex flex-col items-center">
                <span
                  className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary ring-[3px] ring-primary/15"
                  aria-hidden="true"
                />
                {index < items.length - 1 && (
                  <span className="mt-2 w-px flex-1 bg-border" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 pb-0.5">
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground/70">{item.timestamp}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </SectionCard>
  )
}
