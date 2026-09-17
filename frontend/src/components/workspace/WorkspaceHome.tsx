import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, type Variants } from "framer-motion"
import { FilePlus2, BookOpen } from "lucide-react"

import { WorkspaceHero } from "@/components/workspace/WorkspaceHero"
import { SubjectSelector } from "@/components/workspace/SubjectSelector"
import { AcademicOverview } from "@/components/workspace/AcademicOverview"
import { SecondaryActions } from "@/components/workspace/QuickActions"
import { RecentPapersSection } from "@/components/workspace/RecentPapersSection"
import { Button } from "@/components/ui/button"
import { getSubjectById } from "@/lib/academic-subjects"

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06, delayChildren: 0.03 },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
}

export function WorkspaceHome() {
  const [year, setYear] = useState<number | null>(null)
  const [semester, setSemester] = useState<number | null>(null)
  const [subjectId, setSubjectId] = useState("")
  const navigate = useNavigate()

  const subject = subjectId ? getSubjectById(subjectId) : null

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
    >
      <motion.div variants={item}>
        <WorkspaceHero />
      </motion.div>

      <motion.div variants={item}>
        <SubjectSelector
          year={year}
          semester={semester}
          subjectId={subjectId}
          onYearChange={setYear}
          onSemesterChange={setSemester}
          onSubjectChange={setSubjectId}
        />
      </motion.div>

      {subject ? (
        <>
          <motion.div variants={item}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <AcademicOverview
                subjectName={subject.name}
                subjectCode={subject.code}
                year={subject.year}
                semester={subject.semester}
                unitCount={subject.units.length}
              />
              <div className="shrink-0 sm:self-start sm:mt-9">
                <Button
                  size="lg"
                  className="gap-2 shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/35 w-full sm:w-auto"
                  onClick={() => navigate("/workspace/generate-paper")}
                >
                  <FilePlus2 className="size-4" aria-hidden="true" />
                  Generate Question Paper
                </Button>
              </div>
            </div>
          </motion.div>

          <motion.div variants={item}>
            <SecondaryActions />
          </motion.div>

          <motion.div variants={item}>
            <RecentPapersSection subjectId={subjectId} />
          </motion.div>
        </>
      ) : (
        <motion.div variants={item}>
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              <BookOpen className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-base font-semibold tracking-tight text-foreground">
              Select a subject to get started
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Choose a year, semester and subject to view your academic resources.
            </p>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
