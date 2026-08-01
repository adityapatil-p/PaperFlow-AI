import { useNavigate } from "react-router-dom"
import { BookOpen, ChevronRight, Plus } from "lucide-react"

import subjectsIllustration from "@/assets/images/illustrations/subjects.svg"
import { EmptyState } from "@/components/workspace/EmptyState"
import { SectionCard } from "@/components/workspace/SectionCard"
import { Button } from "@/components/ui/button"

export interface Subject {
  id: string
  name: string
  description: string
}

export function SubjectsSection({ subjects = [] }: { subjects?: Subject[] }) {
  const navigate = useNavigate()

  return (
    <SectionCard
      icon={BookOpen}
      title="Subjects"
      tone="warning"
      action={
        subjects.length > 0 ? (
          <button
            type="button"
            className="inline-flex items-center gap-0.5 rounded-lg px-1.5 py-1 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            View all
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        ) : undefined
      }
    >
      {subjects.length === 0 ? (
        <EmptyState
          illustration={
            <img src={subjectsIllustration} alt="" className="size-32 sm:size-36" aria-hidden="true" />
          }
          title="No subjects yet"
          description="Add your first subject to organize syllabus, papers and question banks."
          action={
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => navigate("/workspace/create")}
            >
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
              className="rounded-xl border border-border/70 bg-background/50 p-4 transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-border hover:bg-muted/60"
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
