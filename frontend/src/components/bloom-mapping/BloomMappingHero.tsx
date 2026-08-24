import heroIllustration from "@/assets/images/bloom-mapping/bloom-hero.svg"

export function BloomMappingHero({
  totalMappings,
  approvedMappings,
}: {
  totalMappings: number
  approvedMappings: number
}) {
  const coverage = totalMappings > 0 ? Math.round((approvedMappings / totalMappings) * 100) : 0

  return (
    <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
      <div className="max-w-xl pt-2 sm:pt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
          Bloom Mapping
        </p>
        <h1 className="mt-4 text-3xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
          Bloom Mapping{" "}
          <span className="bg-gradient-to-r from-foreground via-foreground to-primary/70 bg-clip-text text-transparent">
            Engine
          </span>
        </h1>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg sm:leading-[1.7]">
          Automatically classify imported questions using Bloom's Taxonomy
          before blueprint generation.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-clay-sm">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            {totalMappings} {totalMappings === 1 ? "mapping" : "mappings"}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-clay-sm">
            <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
            {coverage}% approved
          </span>
        </div>
      </div>

      <div className="relative shrink-0">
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
