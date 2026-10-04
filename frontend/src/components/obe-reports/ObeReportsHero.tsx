import heroIllustration from "@/assets/images/obe-reports/obe-reports-hero.svg"

export function ObeReportsHero({
  overallAttainment,
  totalQuestions,
  subjectName,
}: {
  overallAttainment: number
  totalQuestions: number
  subjectName?: string | null
}) {
  return (
    <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
      <div className="max-w-xl pt-2 sm:pt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
          OBE Reports
        </p>
        <h1 className="mt-4 text-3xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
          OBE{" "}
          <span className="bg-gradient-to-r from-foreground via-foreground to-primary/70 bg-clip-text text-transparent">
            Reports
          </span>
        </h1>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg sm:leading-[1.7]">
          Outcome-based analytics across Bloom coverage, CO coverage,
          difficulty and question types — generated from your question bank.
        </p>
        {subjectName && (
          <p className="mt-2 text-sm text-primary font-medium">
            Subject: {subjectName}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-clay-sm">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            {overallAttainment}% questions approved
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-clay-sm">
            <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
            {totalQuestions} questions analysed
          </span>
        </div>
      </div>

      <div className="relative shrink-0 print:hidden">
        <span
          aria-hidden="true"
          className="absolute inset-0 m-auto size-72 rounded-full bg-[radial-gradient(circle,rgb(109_93_246/0.16),transparent_70%)] blur-2xl sm:size-80"
        />
        <img
          src={heroIllustration}
          alt=""
          aria-hidden="true"
          className="relative w-64 drop-shadow-[0_28px_48px_rgb(109_93_246/0.24)] sm:w-72 lg:w-80"
        />
      </div>
    </div>
  )
}