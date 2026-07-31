import { motion, type Variants } from "framer-motion"
import { BookOpen, Plus } from "lucide-react"

import { WorkspaceIllustration } from "@/components/common/WorkspaceIllustration"
import { Button } from "@/components/ui/button"

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.1 },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

export function EmptyWorkspaceState() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center px-6 py-16 text-center"
    >
      <motion.div variants={item}>
        <WorkspaceIllustration />
      </motion.div>

      <motion.h1
        variants={item}
        className="mt-10 text-2xl font-semibold tracking-tight text-foreground"
      >
        No Subject Workspace
      </motion.h1>

      <motion.p
        variants={item}
        className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground"
      >
        Create your first subject workspace to start organizing syllabus, previous year papers,
        question banks and generated papers.
      </motion.p>

      <motion.div variants={item} className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Button size="lg" className="gap-2 shadow-clay-sm">
          <Plus className="size-4" aria-hidden="true" />
          Create Workspace
        </Button>
        <Button size="lg" variant="outline" className="gap-2">
          <BookOpen className="size-4" aria-hidden="true" />
          Learn More
        </Button>
      </motion.div>
    </motion.div>
  )
}
