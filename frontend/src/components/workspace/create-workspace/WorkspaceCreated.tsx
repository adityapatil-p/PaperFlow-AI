import { useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"

import workspaceSuccessIllustration from "@/assets/images/illustrations/workspace-success.svg"
import { Button } from "@/components/ui/button"

export function WorkspaceCreated({
  workspaceName,
  onContinue,
}: {
  workspaceName: string
  onContinue: () => void
}) {
  useEffect(() => {
    const timer = window.setTimeout(onContinue, 2600)
    return () => window.clearTimeout(timer)
  }, [onContinue])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col items-center py-12 text-center sm:py-16"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.05 }}
      >
        <img
          src={workspaceSuccessIllustration}
          alt=""
          aria-hidden="true"
          className="size-56 sm:size-64"
        />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut", delay: 0.15 }}
      >
        <h2 className="mt-8 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Workspace Created Successfully
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          “{workspaceName}” is ready. Next, upload your syllabus and previous
          year papers so we can build your question bank.
        </p>
      </motion.div>
      <Button
        type="button"
        size="lg"
        className="mt-9 gap-2 shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/35"
        onClick={onContinue}
      >
        Continue to Upload Documents
        <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
      <p className="mt-3.5 text-[11px] text-muted-foreground">
        Redirecting automatically…
      </p>
    </motion.div>
  )
}
