import { cn } from "@/lib/utils"

/**
 * PaperFlow brand mark.
 *
 * Visual concept: paper/document shape with a flowing ribbon emerging through it,
 * plus subtle digital/AI dots. Communicates Paper + Flow + Technology.
 *
 * Use `<Logo />` for the icon-only variant (collapsed sidebar, small spaces).
 * Use `<LogoWordmark />` for icon + "PaperFlow" wordmark (expanded sidebar, headers).
 */

function LogoIcon({ size = 32 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      aria-hidden="true"
    >
      {/* Paper body — folded-corner document shape */}
      <path
        d="M8 5.5C8 5.22 8.22 5 8.5 5H19L24 10V26.5C24 26.78 23.78 27 23.5 27H8.5C8.22 27 8 26.78 8 26.5V5.5Z"
        fill="rgba(255,255,255,0.18)"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="0.4"
      />
      {/* Folded corner */}
      <path
        d="M19 5V10H24"
        fill="rgba(255,255,255,0.08)"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="0.5"
        strokeLinejoin="round"
      />
      {/* Flow ribbon — smooth S-curve emerging from the paper */}
      <path
        d="M11 13.5C11 13.5 13.5 17 16 17C18.5 17 18.5 20.5 21 20.5C23 20.5 23.5 23 21.5 25"
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {/* AI / digital dots — subtle technology signal */}
      <circle cx="12" cy="22.5" r="0.9" fill="rgba(255,255,255,0.55)" />
      <circle cx="15.5" cy="24.5" r="0.65" fill="rgba(255,255,255,0.35)" />
      <circle cx="10" cy="19.5" r="0.55" fill="rgba(255,255,255,0.3)" />
    </svg>
  )
}

export function Logo({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8b7df9] to-[#5b4be0] shadow-clay-sm",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <LogoIcon size={size} />
    </span>
  )
}

export function LogoWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Logo size={28} />
      <span className="flex flex-col leading-none">
        <span className="text-sm font-bold tracking-tight text-foreground">PaperFlow</span>
        <span className="mt-0.5 text-[10px] font-medium tracking-wide text-muted-foreground">
          AI-Powered Assessment
        </span>
      </span>
    </span>
  )
}
