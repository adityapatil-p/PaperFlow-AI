import { TriangleAlert } from "lucide-react"

export function BlueprintValidation({ errors }: { errors: string[] }) {
  if (errors.length === 0) return null

  return (
    <section className="rounded-2xl border border-destructive/20 bg-destructive/[0.04] p-5 shadow-clay-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-destructive/10 text-destructive">
          <TriangleAlert className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold tracking-tight text-destructive">
            Blueprint Validation Errors
          </h2>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
            The following issues were detected. Please fix them before generating a paper.
          </p>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {errors.map((error, i) => (
          <li
            key={i}
            className="flex items-start gap-2 rounded-lg border border-destructive/10 bg-card px-3.5 py-2.5 text-[13px] leading-relaxed text-foreground"
          >
            <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-destructive" aria-hidden="true" />
            {error}
          </li>
        ))}
      </ul>
    </section>
  )
}
