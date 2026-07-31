import { BookOpen, Plus } from "lucide-react"

import { EmptyState } from "@/components/workspace/EmptyState"
import { SectionCard } from "@/components/workspace/SectionCard"
import { Button } from "@/components/ui/button"

export interface Subject {
  id: string
  name: string
  description: string
}

export function SubjectsSection({ subjects = [] }: { subjects?: Subject[] }) {
  return (
    <SectionCard title="Subjects">
      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects yet"
          description="Add your first subject to organize syllabus, papers and question banks."
          action={
            <Button variant="outline" size="sm" className="gap-1.5">
              <Plus className="size-3.5" aria-hidden="true" />
              Add Subject
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {subjects.map((subject) => (
            <li
              key={subject.id}
              className="rounded-xl border border-border/70 bg-background/50 p-4 transition-colors hover:border-border hover:bg-muted/50"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{subject.name}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {subject.description}
                  </p>
                </div>
                <Button variant="ghost" size="sm" className="shrink-0">
                  View Subject
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  )
}
