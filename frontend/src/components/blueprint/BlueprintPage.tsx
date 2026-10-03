import { useCallback, useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, type Variants } from "framer-motion"

import {
  buildBlueprint,
  buildTeacherBlueprint,
  loadBlueprint,
  saveBlueprint,
  validateTotalMarks,
  type BlueprintSection,
  type UnitDistribution,
  type BloomDistribution,
  type CoDistribution,
} from "@/lib/blueprint"
import { findCompatiblePattern, findPattern, hasCompatiblePattern } from "@/lib/paper-pattern"
import { BlueprintCharts } from "@/components/blueprint/BlueprintCharts"
import { BlueprintControls } from "@/components/blueprint/BlueprintControls"
import { BlueprintFooter } from "@/components/blueprint/BlueprintFooter"
import { BlueprintHero } from "@/components/blueprint/BlueprintHero"
import { BlueprintPreview } from "@/components/blueprint/BlueprintPreview"
import { BlueprintSummaryCards } from "@/components/blueprint/BlueprintSummaryCards"
import { BlueprintSummaryPanel } from "@/components/blueprint/BlueprintSummaryPanel"
import { BlueprintTable } from "@/components/blueprint/BlueprintTable"
import { BlueprintValidation } from "@/components/blueprint/BlueprintValidation"
import { SectionEditor } from "@/components/blueprint/SectionEditor"
import { UnitDistributionEditor } from "@/components/blueprint/UnitDistributionEditor"
import { BloomDistributionEditor } from "@/components/blueprint/BloomDistributionEditor"
import { CoDistributionEditor } from "@/components/blueprint/CoDistributionEditor"
import { FeasibilityPanel } from "@/components/blueprint/FeasibilityPanel"
import { BlueprintSummary } from "@/components/blueprint/BlueprintSummary"
import { useWorkspace } from "@/contexts/WorkspaceContext"
import {
  apiCreateBlueprint,
  apiGetQuestions,
} from "@/lib/api"
import type { Question } from "@/lib/question-bank"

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
  const initialPattern = hasCompatiblePattern(initialMarks)
    ? findCompatiblePattern(initialMarks)!.value
    : "rtmnu-btech-70"

  const [patternValue, setPatternValue] = useState(initialPattern)
  const [totalMarks, setTotalMarks] = useState<number | null>(initialMarks)
  const [marksError, setMarksError] = useState("")
  const [locked, setLocked] = useState(() => {
    const pb = loadBlueprint()
    return pb?.locked ?? false
  })
  const [subjectMismatch, setSubjectMismatch] = useState(false)
  const [noCompatiblePattern, setNoCompatiblePattern] = useState(false)

  // Custom blueprint state
  const [customMode, setCustomMode] = useState(false)
  const [liveQuestions, setLiveQuestions] = useState<Array<Pick<Question, "subjectId" | "subject">>>([])
  const [sections, setSections] = useState<BlueprintSection[]>([])
  const [unitDistribution, setUnitDistribution] = useState<UnitDistribution[]>([])
  const [bloomDistribution, setBloomDistribution] = useState<BloomDistribution[]>([])
  const [coDistribution, setCoDistribution] = useState<CoDistribution[]>([])
  const [unitDistEnabled, setUnitDistEnabled] = useState(true) // Unit distribution is now mandatory
  const [bloomDistEnabled, setBloomDistEnabled] = useState(false)
  const [coDistEnabled, setCoDistEnabled] = useState(false)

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
    // Restore custom blueprint state if present
    if (persistedBlueprint && persistedBlueprint.sections) {
      setCustomMode(true)
      setSections(persistedBlueprint.sections)
      setUnitDistribution(persistedBlueprint.unitDistribution ?? [])
      setBloomDistribution(persistedBlueprint.bloomDistribution ?? [])
      setCoDistribution(persistedBlueprint.coDistribution ?? [])
      setUnitDistEnabled(persistedBlueprint.unitDistributionEnabled ?? false)
      setBloomDistEnabled(persistedBlueprint.bloomDistributionEnabled ?? false)
      setCoDistEnabled(persistedBlueprint.coDistributionEnabled ?? false)
    }
  }, [persistedBlueprint, selectedSubjectId])

  // Auto-select compatible pattern when totalMarks changes (only in pattern mode)
  useEffect(() => {
    if (!customMode && effectiveTotalMarks !== null) {
      if (hasCompatiblePattern(effectiveTotalMarks)) {
        const compatiblePattern = findCompatiblePattern(effectiveTotalMarks)!
        if (patternValue !== compatiblePattern.value) {
          setPatternValue(compatiblePattern.value)
          setNoCompatiblePattern(false)
        }
      } else {
        setNoCompatiblePattern(true)
      }
    }
  }, [customMode, effectiveTotalMarks, patternValue])

  // Invalidate lock when subject or total marks change
  useEffect(() => {
    if (locked && (subjectMismatch || (persistedBlueprint && persistedBlueprint.subjectId !== selectedSubjectId))) {
      setLocked(false)
    }
    if (locked && effectiveTotalMarks !== null && persistedBlueprint?.locked && persistedBlueprint.lockedTotalMarks !== effectiveTotalMarks) {
      setLocked(false)
    }
    if (locked && persistedBlueprint?.locked && patternValue !== persistedBlueprint.lockedPatternValue) {
      setLocked(false)
    }
    // Also invalidate if custom blueprint validation errors exist
    if (locked && customMode) {
      const customBlueprint = buildTeacherBlueprint({
        subjectId: selectedSubjectId ?? "",
        totalMarks: effectiveTotalMarks ?? 0,
        sections,
        unitDistribution,
        bloomDistribution,
        coDistribution,
        unitDistributionEnabled: unitDistEnabled,
        bloomDistributionEnabled: bloomDistEnabled,
        coDistributionEnabled: coDistEnabled,
      })
      if (customBlueprint.validationErrors.length > 0) {
        setLocked(false)
      }
    }
  }, [
    locked,
    subjectMismatch,
    selectedSubjectId,
    effectiveTotalMarks,
    patternValue,
    persistedBlueprint,
    customMode,
    sections,
    unitDistribution,
    bloomDistribution,
    coDistribution,
    unitDistEnabled,
    bloomDistEnabled,
    coDistEnabled,
  ])

  // Clear stale blueprint from sessionStorage when pattern or totalMarks changes incompatibly
  useEffect(() => {
    if (persistedBlueprint && effectiveTotalMarks !== null) {
      const pattern = findPattern(patternValue)
      if (pattern && pattern.maximumMarks !== effectiveTotalMarks) {
        try {
          sessionStorage.removeItem("paperflow.blueprint.latest")
        } catch {
          // storage unavailable
        }
      }
    }
  }, [persistedBlueprint, patternValue, effectiveTotalMarks])

  useEffect(() => {
    let active = true

    async function loadLiveQuestions() {
      if (!selectedSubjectId) {
        setLiveQuestions([])
        return
      }

      try {
        const response = await apiGetQuestions({ subjectId: selectedSubjectId, limit: 100 })
        if (!active) return
        setLiveQuestions(
          response.questions.map((question) => ({
            subjectId: question.subjectId,
            subject: question.subjectId,
          })),
        )
      } catch {
        if (active) {
          setLiveQuestions([])
        }
      }
    }

    loadLiveQuestions()
    return () => {
      active = false
    }
  }, [selectedSubjectId])

  // Build blueprint based on mode
  const blueprint = useMemo(() => {
    if (customMode && selectedSubjectId && effectiveTotalMarks !== null) {
      return buildTeacherBlueprint({
        subjectId: selectedSubjectId,
        totalMarks: effectiveTotalMarks,
        sections,
        unitDistribution,
        bloomDistribution,
        coDistribution,
        unitDistributionEnabled: unitDistEnabled,
        bloomDistributionEnabled: bloomDistEnabled,
        coDistributionEnabled: coDistEnabled,
        patternId: "custom",
        patternLabel: "Custom Blueprint",
        university: "Custom",
        duration: "3 Hours",
        instructions: [],
        questions: liveQuestions,
      })
    }
    return buildBlueprint(
      patternValue,
      effectiveTotalMarks ?? undefined,
      selectedSubjectId ?? undefined,
      liveQuestions,
    )
  }, [
    customMode,
    selectedSubjectId,
    effectiveTotalMarks,
    sections,
    unitDistribution,
    bloomDistribution,
    coDistribution,
    unitDistEnabled,
    bloomDistEnabled,
    coDistEnabled,
    patternValue,
    liveQuestions,
  ])

  // Save blueprint with lock state (both sessionStorage and backend)
  const saveToBackend = useCallback(async (bp: typeof blueprint) => {
    if (!selectedSubjectId || !effectiveTotalMarks) return
    try {
      // Convert blueprint sections to API rows format
      const rows = bp.sections?.map((s) => ({
        label: s.label,
        questionCount: s.questionCount,
        marksPerQuestion: s.marksPerQuestion,
        questionType: s.questionType,
      })) ?? bp.questionGroups.map((group) => {
        const questionCount = Math.max(1, group.questions[0]?.subQuestions.length ?? 1)
        return {
          label: group.unit || `Group ${group.number}`,
          questionCount,
          marksPerQuestion: group.questions[0]?.subQuestions[0]?.marks ?? Math.max(1, Math.round(group.totalMarks / questionCount)),
          questionType: "short-answer",
        }
      })

      await apiCreateBlueprint({
        name: customMode ? "Custom Blueprint" : `${bp.patternLabel} Blueprint`,
        description: "",
        subjectId: selectedSubjectId,
        totalMarks: effectiveTotalMarks,
        rows,
        // Extended fields for full blueprint persistence
        patternId: bp.patternId,
        patternLabel: bp.patternLabel,
        university: bp.university,
        maximumMarks: bp.maximumMarks,
        duration: bp.duration,
        totalUnits: bp.totalUnits,
        instructions: bp.instructions,
        questionGroups: bp.questionGroups,
        totalQuestions: bp.totalQuestions,
        choiceQuestions: bp.choiceQuestions,
        validationErrors: bp.validationErrors,
        locked: bp.locked,
        lockedPatternValue: bp.lockedPatternValue,
        lockedTotalMarks: bp.lockedTotalMarks,
        sections: bp.sections,
        unitDistribution: bp.unitDistribution,
        bloomDistribution: bp.bloomDistribution,
        coDistribution: bp.coDistribution,
        feasibility: bp.feasibility,
        unitDistributionEnabled: bp.unitDistributionEnabled,
        bloomDistributionEnabled: bp.bloomDistributionEnabled,
        coDistributionEnabled: bp.coDistributionEnabled,
      })
    } catch (err) {
      console.error("Failed to save blueprint to backend:", err)
    }
  }, [selectedSubjectId, effectiveTotalMarks, customMode])

  useEffect(() => {
    const blueprintWithLock = {
      ...blueprint,
      locked,
      lockedPatternValue: locked ? (customMode ? "custom" : patternValue) : undefined,
      lockedTotalMarks: locked ? effectiveTotalMarks ?? undefined : undefined,
    }
    saveBlueprint(blueprintWithLock)
    if (locked && selectedSubjectId && effectiveTotalMarks) {
      saveToBackend(blueprintWithLock)
    }
  }, [blueprint, locked, customMode, patternValue, effectiveTotalMarks, selectedSubjectId, saveToBackend])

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
    setCustomMode(false)
  }, [])

  const handleToggleCustomMode = useCallback((enabled: boolean) => {
    setCustomMode(enabled)
    if (enabled) {
      // Initialize sections with a default if empty
      if (sections.length === 0 && effectiveTotalMarks !== null) {
        setSections([
          {
            id: crypto.randomUUID(),
            label: "Section A",
            questionType: "short-answer",
            questionCount: Math.max(1, Math.floor(effectiveTotalMarks / 10)),
            marksPerQuestion: 10,
            totalMarks: Math.max(1, Math.floor(effectiveTotalMarks / 10)) * 10,
          },
        ])
      }
    }
  }, [sections.length, effectiveTotalMarks])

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

      {noCompatiblePattern && effectiveTotalMarks !== null && !customMode && (
        <motion.div variants={item} className="rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
          <strong>No compatible paper pattern is available for {effectiveTotalMarks} marks.</strong>
          Please select a different total marks value (35 or 70) or create a custom blueprint.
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
          customMode={customMode}
          onToggleCustomMode={handleToggleCustomMode}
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

      {customMode ? (
        <>
          <motion.div variants={item}>
            <SectionEditor
              sections={sections}
              onChange={setSections}
              locked={locked}
              totalMarks={effectiveTotalMarks ?? 0}
            />
          </motion.div>

          <motion.div variants={item}>
            <UnitDistributionEditor
              subjectId={selectedSubjectId}
              distribution={unitDistribution}
              onChange={setUnitDistribution}
              enabled={unitDistEnabled}
              onToggleEnabled={setUnitDistEnabled}
              totalMarks={effectiveTotalMarks ?? 0}
              locked={locked}
            />
          </motion.div>

          <motion.div variants={item}>
            <BloomDistributionEditor
              distribution={bloomDistribution}
              onChange={setBloomDistribution}
              enabled={bloomDistEnabled}
              onToggleEnabled={setBloomDistEnabled}
              totalMarks={effectiveTotalMarks ?? 0}
              locked={locked}
            />
          </motion.div>

          <motion.div variants={item}>
            <CoDistributionEditor
              subjectId={selectedSubjectId}
              distribution={coDistribution}
              onChange={setCoDistribution}
              enabled={coDistEnabled}
              onToggleEnabled={setCoDistEnabled}
              totalMarks={effectiveTotalMarks ?? 0}
              locked={locked}
            />
          </motion.div>

          <motion.div variants={item}>
            <FeasibilityPanel feasibility={blueprint.feasibility} />
          </motion.div>

          <motion.div variants={item}>
            <BlueprintSummary blueprint={blueprint} />
          </motion.div>
        </>
      ) : (
        <>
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
        </>
      )}

      <motion.div variants={item}>
        <BlueprintFooter
          locked={locked}
          maximumMarks={effectiveTotalMarks ?? blueprint.maximumMarks}
          onEdit={() => setLocked(false)}
          onLock={() => setLocked(true)}
          onGenerate={handleGenerate}
          disabled={
            blueprint.validationErrors.length > 0 ||
            (unitDistEnabled && blueprint.unitDistribution && blueprint.unitDistribution.reduce((sum, d) => sum + d.marks, 0) !== effectiveTotalMarks) ||
            (bloomDistEnabled && blueprint.bloomDistribution && blueprint.bloomDistribution.reduce((sum, d) => sum + d.marks, 0) !== effectiveTotalMarks) ||
            (coDistEnabled && blueprint.coDistribution && blueprint.coDistribution.reduce((sum, d) => sum + d.marks, 0) !== effectiveTotalMarks) ||
            !selectedSubjectId ||
            !effectiveTotalMarks
          }
        />
      </motion.div>
    </motion.div>
  )
}