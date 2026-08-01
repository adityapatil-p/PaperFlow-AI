import { motion, type Variants } from "framer-motion"

import { ContinueWorkingCard } from "@/components/workspace/ContinueWorkingCard"
import { RecentActivity } from "@/components/workspace/RecentActivity"
import { RecentPapersSection } from "@/components/workspace/RecentPapersSection"
import { SubjectsSection } from "@/components/workspace/SubjectsSection"
import { WelcomeHero } from "@/components/workspace/WelcomeHero"

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

export function WorkspaceHome() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:space-y-16 sm:px-6 sm:py-12 lg:px-8 lg:py-14"
    >
      <motion.div variants={item}>
        <WelcomeHero />
      </motion.div>

      <motion.div variants={item}>
        <ContinueWorkingCard />
      </motion.div>

      <motion.div variants={item} className="grid gap-6 lg:grid-cols-2">
        <RecentPapersSection />
        <SubjectsSection />
      </motion.div>

      <motion.div variants={item}>
        <RecentActivity />
      </motion.div>
    </motion.div>
  )
}
