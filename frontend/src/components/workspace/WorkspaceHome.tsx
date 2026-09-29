import { useNavigate } from "react-router-dom"
import { motion, type Variants } from "framer-motion"
import { FilePlus2, BookOpen, FileText } from "lucide-react"

import { WorkspaceHero } from "@/components/workspace/WorkspaceHero"
import { SubjectSelector } from "@/components/workspace/SubjectSelector"
import { AcademicOverview } from "@/components/workspace/AcademicOverview"
import { SecondaryActions } from "@/components/workspace/QuickActions"
import { RecentPapersSection } from "@/components/workspace/RecentPapersSection"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { TOTAL_MARKS_PRESETS } from "@/lib/blueprint"
import { useWorkspace } from "@/contexts/WorkspaceContext"
import { useState } from "react"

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
  const navigate = useNavigate()
  const {
    activeSubject,
    selectedYear,
    selectedSemester,
    selectedSubjectId,
    setSelectedSubject,
  } = useWorkspace()

  const [paperMarks, setPaperMarks] = useState<number>(70)

  const handleYearChange = (year: number) => {
    setSelectedSubject(year, 0, "")
  }

  const handleSemesterChange = (semester: number) => {
    if (selectedYear) {
      setSelectedSubject(selectedYear, semester, "")
    }
  }

  const handleSubjectChange = (subjectId: string) => {
    if (selectedYear && selectedSemester) {
      setSelectedSubject(selectedYear, selectedSemester, subjectId)
    }
  }

  const handleGenerate = () => {
    try {
      sessionStorage.setItem("paperflow.paperMarks", String(paperMarks))
    } catch {}
    navigate("/workspace/blueprint")
  }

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
          year={selectedYear}
          semester={selectedSemester}
          subjectId={selectedSubjectId}
          onYearChange={handleYearChange}
          onSemesterChange={handleSemesterChange}
          onSubjectChange={handleSubjectChange}
        />
      </motion.div>

      {activeSubject ? (
        <>
          <motion.div variants={item}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <AcademicOverview
                subjectName={activeSubject.name}
                subjectCode={activeSubject.code}
                year={activeSubject.year}
                semester={activeSubject.semester}
                unitCount={activeSubject.units.length}
                credits={activeSubject.credits}
                marks={activeSubject.marks}
                courseOutcomes={activeSubject.courseOutcomes}
              />
              <div className="shrink-0 sm:self-start sm:mt-9">
                <Button
                  size="lg"
                  className="gap-2 shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/35 w-full sm:w-auto"
                  onClick={() => navigate("/workspace/blueprint")}
                >
                  <FilePlus2 className="size-4" aria-hidden="true" />
                  Generate Question Paper
                </Button>
              </div>
            </div>
          </motion.div>

          <motion.div variants={item}>
            <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <FileText className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-foreground">Paper Configuration</h2>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">Set the total marks for the paper you want to generate.</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <Select
                  aria-label="Paper total marks"
                  value={String(paperMarks)}
                  onValueChange={(v) => setPaperMarks(Number(v))}
                  options={TOTAL_MARKS_PRESETS.map((m) => ({ value: String(m), label: `${m} marks` }))}
                  placeholder="Select marks"
                />
                <Button
                  size="lg"
                  className="gap-2 shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/35 w-full sm:w-auto"
                  onClick={handleGenerate}
                >
                  <FilePlus2 className="size-4" aria-hidden="true" />
                  Generate Question Paper
                </Button>
              </div>
            </section>
          </motion.div>

          <motion.div variants={item}>
            <SecondaryActions />
          </motion.div>

          <motion.div variants={item}>
            <RecentPapersSection subjectId={selectedSubjectId} />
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
