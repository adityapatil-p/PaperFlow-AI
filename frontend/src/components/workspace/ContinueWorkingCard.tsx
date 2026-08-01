import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Clock, Plus } from "lucide-react"

import continueWorking from "@/assets/images/illustrations/continue-working.svg"
import { Button } from "@/components/ui/button"

export function ContinueWorkingCard() {
  const navigate = useNavigate()

  return (
    <section className="relative overflow-hidden rounded-[20px] border border-border bg-card shadow-clay-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-clay">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <span className="absolute -right-16 -top-24 size-72 rounded-full bg-primary/5 blur-3xl" />
        <span className="absolute -bottom-20 -left-16 size-64 rounded-full bg-blue-500/5 blur-3xl" />
        <motion.span
          className="absolute left-[6%] top-12 size-10 rounded-xl border border-primary/10 bg-primary/5 shadow-sm"
          animate={{ y: [0, -8, 0], rotate: [6, 12, 6] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.span
          className="absolute right-[8%] top-16 size-8 rounded-lg border border-blue-500/10 bg-blue-500/5 shadow-sm"
          animate={{ y: [0, -6, 0], rotate: [-6, -10, -6] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
        <motion.span
          className="absolute bottom-10 left-[12%] size-7 rounded-lg border border-warning/15 bg-warning/5 shadow-sm"
          animate={{ y: [0, -5, 0], rotate: [3, 8, 3] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
        <motion.span
          className="absolute bottom-14 right-[16%] size-6 rounded-lg border border-success/15 bg-success/5 shadow-sm"
          animate={{ y: [0, -5, 0], rotate: [-4, -8, -4] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        />
        <span className="absolute right-[24%] top-10 size-1.5 rounded-full bg-primary/30" />
        <span className="absolute bottom-9 left-[24%] size-1.5 rounded-full bg-blue-500/30" />
      </div>

      <div className="relative flex flex-col items-center justify-center gap-12 px-6 py-14 sm:px-10 sm:py-16 lg:flex-row lg:gap-16 lg:px-16 lg:py-20">
        <div className="relative shrink-0">
          <span
            aria-hidden="true"
            className="absolute inset-0 m-auto size-[85%] rounded-full bg-[radial-gradient(circle,rgb(109_93_246/0.14),transparent_70%)] blur-2xl"
          />
          <img
            src={continueWorking}
            alt=""
            className="relative w-80 drop-shadow-[0_24px_40px_rgb(109_93_246/0.2)] sm:w-[26rem] lg:w-[28rem]"
            aria-hidden="true"
          />
        </div>
        <div className="flex max-w-md flex-col items-center text-center lg:items-start lg:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
            <Clock className="size-3" aria-hidden="true" />
            Continue Working
          </span>
          <h2 className="mt-5 text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
            No recent work
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
            Create your first paper to continue here.
          </p>
          <Button
            size="lg"
            className="mt-9 gap-2 shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/35"
            onClick={() => navigate("/workspace/create")}
          >
            <Plus className="size-4" aria-hidden="true" />
            Create Paper
          </Button>
        </div>
      </div>
    </section>
  )
}
