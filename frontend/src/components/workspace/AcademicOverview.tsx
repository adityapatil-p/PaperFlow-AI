import { BookOpen, FileText, Layers, Target, Award, Clock } from "lucide-react"

import { cn } from "@/lib/utils"

interface Stat {
  label: string
  value: number | string
  icon: typeof FileText
  tone: string
}

interface AcademicOverviewProps {
  subjectName: string
  subjectCode: string
  year: number
  semester: number
  unitCount: number
  credits?: number
  marks?: {
    total: number
    internal: number
    university: number
  }
  courseOutcomes?: Array<{ code: string; description: string }>
}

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
  credits,
  marks,
  courseOutcomes,
}: AcademicOverviewProps) {
  const stats: Stat[] = [
    { label: "Units", value: unitCount, icon: Layers, tone: "bg-warning/10 text-warning" },
    { label: "Course Outcomes", value: courseOutcomes?.length ?? 0, icon: Target, tone: "bg-blue-500/10 text-blue-600" },
    { label: "Credits", value: credits ?? "—", icon: Award, tone: "bg-success/10 text-success" },
    { label: "Total Marks", value: marks?.total ?? "—", icon: Clock, tone: "bg-primary/10 text-primary" },
  ]

  return (
    <section aria-label={`Academic overview for ${subjectName}`}>
      <div className="flex items-baseline gap-3 mb-1">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{subjectName}</h2>
        <span className="text-xs font-medium text-muted-foreground">{subjectCode}</span>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        {ordinal(year)} Year · Semester {semester} · {unitCount} units
        {credits && ` · ${credits} credits`}
        {marks && ` · ${marks.total} marks`}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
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
      {courseOutcomes && courseOutcomes.length > 0 && (
        <div className="mt-4 rounded-xl border border-border/70 bg-card p-4 shadow-clay-sm">
          <h3 className="text-sm font-semibold text-foreground mb-2">Course Outcomes</h3>
          <ul className="space-y-1.5">
            {courseOutcomes.map((co) => (
              <li key={co.code} className="flex gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground shrink-0">{co.code}:</span>
                <span>{co.description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
