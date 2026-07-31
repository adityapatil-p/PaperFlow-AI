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
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-[13px] font-medium text-primary">{getToday()}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {getGreeting()}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Ready to create your next question paper?
        </p>
      </div>
      <QuickActions />
    </div>
  )
}
