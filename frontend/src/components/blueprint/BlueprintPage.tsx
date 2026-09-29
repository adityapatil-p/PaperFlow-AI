import { useCallback, useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, type Variants } from "framer-motion"

import { buildBlueprint, loadBlueprint, saveBlueprint, validateTotalMarks } from "@/lib/blueprint"
import { BlueprintCharts } from "@/components/blueprint/BlueprintCharts"
import { BlueprintControls } from "@/components/blueprint/BlueprintControls"
import { BlueprintFooter } from "@/components/blueprint/BlueprintFooter"
import { BlueprintHero } from "@/components/blueprint/BlueprintHero"
import { BlueprintPreview } from "@/components/blueprint/BlueprintPreview"
import { BlueprintSummaryCards } from "@/components/blueprint/BlueprintSummaryCards"
import { BlueprintSummaryPanel } from "@/components/blueprint/BlueprintSummaryPanel"
import { BlueprintTable } from "@/components/blueprint/BlueprintTable"
import { BlueprintValidation } from "@/components/blueprint/BlueprintValidation"
import { useWorkspace } from "@/contexts/WorkspaceContext"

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

export function BlueprintPage() {
  const navigate = useNavigate()
  const { selectedSubjectId, activeSubject } = useWorkspace()

  // Read paper marks from sessionStorage (set by Subject Workspace)
  const storedPaperMarks = useMemo(() => {
    try {
      const v = sessionStorage.getItem("paperflow.paperMarks")
      return v ? Number(v) : null
    } catch {
      return null
    }
  }, [])

  const initialMarks = storedPaperMarks ?? 70
  const initialPattern = initialMarks === 35 ? "rtmnu-btech-35" : "rtmnu-btech-70"

  const [patternValue, setPatternValue] = useState(initialPattern)
  const [totalMarks, setTotalMarks] = useState<number | null>(initialMarks)
  const [marksError, setMarksError] = useState("")
  const [locked, setLocked] = useState(false)
  const [subjectMismatch, setSubjectMismatch] = useState(false)

  const effectiveTotalMarks = useMemo(() => {
    if (totalMarks !== null && totalMarks > 0) return totalMarks
    return null
  }, [totalMarks])

  // Load persisted blueprint and verify subject match
  const persistedBlueprint = useMemo(() => loadBlueprint(), [])
  useEffect(() => {
    if (persistedBlueprint && selectedSubjectId && persistedBlueprint.subjectId && persistedBlueprint.subjectId !== selectedSubjectId) {
      setSubjectMismatch(true)
    } else {
      setSubjectMismatch(false)
    }
  }, [persistedBlueprint, selectedSubjectId])

  const blueprint = useMemo(
    () => buildBlueprint(patternValue, effectiveTotalMarks ?? undefined, selectedSubjectId ?? undefined),
    [patternValue, effectiveTotalMarks, selectedSubjectId],
  )

  useEffect(() => {
    saveBlueprint(blueprint)
  }, [blueprint])

  const handleTotalMarksChange = useCallback(
    (marks: number) => {
      setTotalMarks(marks)
      setMarksError("")
    },
    [],
  )

  const handleCustomMarksChange = useCallback((value: string) => {
    const num = Number(value.trim())
    if (value.trim() === "") {
      setTotalMarks(null)
      setMarksError(validateTotalMarks(""))
    } else if (Number.isFinite(num) && num > 0 && Number.isInteger(num)) {
      setTotalMarks(num)
      setMarksError("")
    } else {
      setTotalMarks(null)
      setMarksError(validateTotalMarks(value))
    }
  }, [])

  const handlePatternChange = useCallback((pattern: string) => {
    setPatternValue(pattern)
  }, [])

  function handleGenerate() {
    navigate("/workspace/generate-paper")
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
    >
      {subjectMismatch && (
        <motion.div variants={item} className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Blueprint subject (<strong>{persistedBlueprint?.subjectId}</strong>) does not match the currently selected subject (<strong>{selectedSubjectId}</strong>). Please review or create a new blueprint for this subject.
        </motion.div>
      )}

      {activeSubject && !subjectMismatch && (
        <motion.div variants={item} className="text-xs text-muted-foreground">
          Active subject: <strong>{activeSubject.name}</strong> ({activeSubject.code}) · Semester {activeSubject.semester}
          {totalMarks !== null && (
            <span className="ml-2 px-2 py-0.5 rounded bg-primary/10 text-primary text-[11px] font-medium">
              Paper Total: {totalMarks} Marks
            </span>
          )}
        </motion.div>
      )}

      <motion.div variants={item}>
        <BlueprintHero
          maximumMarks={effectiveTotalMarks ?? blueprint.maximumMarks}
          groups={blueprint.questionGroups.length}
        />
      </motion.div>

      <motion.div variants={item}>
        <BlueprintControls
          patternValue={patternValue}
          totalMarks={totalMarks}
          locked={locked}
          marksError={marksError}
          onPatternChange={handlePatternChange}
          onTotalMarksChange={handleTotalMarksChange}
          onCustomMarksChange={handleCustomMarksChange}
        />
      </motion.div>

      {blueprint.validationErrors.length > 0 ? (
        <motion.div variants={item}>
          <BlueprintValidation errors={blueprint.validationErrors} />
        </motion.div>
      ) : null}

      <motion.div variants={item}>
        <BlueprintSummaryCards
          maximumMarks={effectiveTotalMarks ?? blueprint.maximumMarks}
          totalQuestions={blueprint.totalQuestions}
          groups={blueprint.questionGroups.length}
          choiceQuestions={blueprint.choiceQuestions}
          duration={blueprint.duration}
          totalUnits={blueprint.totalUnits}
        />
      </motion.div>

      <motion.div
        variants={item}
        className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
      >
        <div className="min-w-0">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Question Group Blueprint
              </h2>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Structure, marks and Bloom levels mapped per question group.
              </p>
            </div>
          </div>
          <BlueprintTable blueprint={blueprint} />
        </div>

        <BlueprintSummaryPanel blueprint={blueprint} />
      </motion.div>

      <motion.div variants={item}>
        <BlueprintPreview blueprint={blueprint} />
      </motion.div>

      <motion.div variants={item}>
        <BlueprintCharts blueprint={blueprint} />
      </motion.div>

      <motion.div variants={item}>
        <BlueprintFooter
          locked={locked}
          maximumMarks={effectiveTotalMarks ?? blueprint.maximumMarks}
          onEdit={() => setLocked(false)}
          onLock={() => setLocked(true)}
          onGenerate={handleGenerate}
        />
      </motion.div>
    </motion.div>
  )
}
