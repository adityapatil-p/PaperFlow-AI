import { QuickActions } from "@/components/workspace/QuickActions"

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good Morning"
  if (hour < 17) return "Good Afternoon"
  return "Good Evening"
}

function getToday() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  })
}

export function WelcomeHero() {
  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      <div className="pt-2 sm:pt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {getToday()}
        </p>
        <h1 className="mt-4 text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
          <span className="bg-gradient-to-r from-foreground via-foreground to-primary/70 bg-clip-text text-transparent">
            {getGreeting()}
          </span>{" "}
          <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg sm:leading-[1.7]">
          Ready to create your next question paper?
        </p>
      </div>
      <QuickActions />
    </div>
  )
}
