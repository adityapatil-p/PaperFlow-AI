import paperflowLogo from "@/assets/logo/ChatGPT Image Sep 8, 2026, 03_15_58 PM.png"
import { cn } from "@/lib/utils"

/**
 * PaperFlow brand mark.
 *
 * Use `<Logo />` for the icon-only variant (collapsed sidebar, small spaces).
 * Use `<LogoWordmark />` for icon + "PaperFlow" wordmark (expanded sidebar, headers).
 */

export function Logo({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <img
        src={paperflowLogo}
        alt="PaperFlow"
        width={size}
        height={size}
        className="h-full w-full object-contain"
        draggable={false}
      />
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
