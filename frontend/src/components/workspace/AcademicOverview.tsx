import { BookOpen, FileText, Layers, Target } from "lucide-react"

import { cn } from "@/lib/utils"

interface Stat {
  label: string
  value: number
  icon: typeof FileText
  tone: string
}

interface AcademicOverviewProps {
  subjectName: string
  subjectCode: string
  year: number
  semester: number
  unitCount: number
}

const EMPTY_STATS: Stat[] = [
  { label: "Previous Papers", value: 0, icon: FileText, tone: "bg-primary/10 text-primary" },
  { label: "Questions", value: 0, icon: BookOpen, tone: "bg-success/10 text-success" },
  { label: "Blueprints", value: 0, icon: Layers, tone: "bg-warning/10 text-warning" },
  { label: "Course Outcomes", value: 0, icon: Target, tone: "bg-blue-500/10 text-blue-600" },
]

function ordinal(n: number): string {
  if (n === 1) return "1st"
  if (n === 2) return "2nd"
  if (n === 3) return "3rd"
  return `${n}th`
}

export function AcademicOverview({
  subjectName,
  subjectCode,
  year,
  semester,
  unitCount,
}: AcademicOverviewProps) {
  return (
    <section aria-label={`Academic overview for ${subjectName}`}>
      <div className="flex items-baseline gap-3 mb-1">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{subjectName}</h2>
        <span className="text-xs font-medium text-muted-foreground">{subjectCode}</span>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        {ordinal(year)} Year · Semester {semester} · {unitCount} units
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {EMPTY_STATS.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-2 rounded-xl border border-border/70 bg-card p-4 shadow-clay-sm transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-clay"
          >
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-lg",
                stat.tone,
              )}
            >
              <stat.icon className="size-[18px]" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xl font-bold tracking-tight text-foreground">
                {stat.value === 0 ? "—" : stat.value}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
