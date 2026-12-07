import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, type Variants } from "framer-motion"

import {
  buildBlueprint,
  buildTeacherBlueprint,
  loadBlueprint,
  saveBlueprint,
  validateTotalMarks,
  type Blueprint,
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
  apiGetBlueprints,
  apiGetQuestions,
  apiUpdateBlueprint,
  type ApiBlueprint,
  type ApiBlueprintInput,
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

function blueprintFromApi(saved: ApiBlueprint): Blueprint {
  const savedPattern = findPattern(saved.patternId ?? saved.lockedPatternValue ?? "")
  const fallback = buildBlueprint(
    savedPattern?.value ?? "rtmnu-btech-70",
    saved.totalMarks,
    saved.subjectId,
    [],
  )

  return {
    ...fallback,
    patternId: saved.patternId ?? fallback.patternId,
    patternLabel: saved.patternLabel ?? saved.name,
    university: saved.university ?? fallback.university,
    maximumMarks: saved.maximumMarks ?? saved.totalMarks,
    totalMarks: saved.totalMarks,
    duration: saved.duration ?? fallback.duration,
    totalUnits: saved.totalUnits ?? fallback.totalUnits,
    instructions: saved.instructions ?? [],
    questionGroups: saved.questionGroups ?? fallback.questionGroups,
    totalQuestions: saved.totalQuestions ?? fallback.totalQuestions,
    choiceQuestions: saved.choiceQuestions ?? fallback.choiceQuestions,
    validationErrors: saved.validationErrors ?? [],
    subjectId: saved.subjectId,
    locked: saved.locked,
    lockedPatternValue: saved.lockedPatternValue,
    lockedTotalMarks: saved.lockedTotalMarks,
    sections: saved.sections,
    unitDistribution: saved.unitDistribution ?? [],
    bloomDistribution: saved.bloomDistribution ?? [],
    coDistribution: saved.coDistribution ?? [],
    feasibility: saved.feasibility ?? fallback.feasibility,
    unitDistributionEnabled: saved.unitDistributionEnabled,
    bloomDistributionEnabled: saved.bloomDistributionEnabled,
    coDistributionEnabled: saved.coDistributionEnabled,
  }
}

export function BlueprintPage() {
  const navigate = useNavigate()
  const { selectedSubjectId, activeSubject, paperMarks, setPaperMarks } = useWorkspace()

  // Use paper marks from WorkspaceContext (synced via localStorage)
  const initialMarks = paperMarks ?? 70
  const initialPattern = hasCompatiblePattern(initialMarks)
    ? findCompatiblePattern(initialMarks)!.value
    : "rtmnu-btech-70"
  const defaultBlueprintSettings = useRef({ marks: initialMarks, pattern: initialPattern })

  const [patternValue, setPatternValue] = useState(initialPattern)
  const [totalMarks, setTotalMarks] = useState<number | null>(initialMarks)
  const [marksError, setMarksError] = useState("")
  const [locked, setLocked] = useState(false)
  const [subjectMismatch, setSubjectMismatch] = useState(false)
  const [noCompatiblePattern, setNoCompatiblePattern] = useState(false)
  const [persistedBlueprint, setPersistedBlueprint] = useState<Blueprint | null>(null)
  const [persistedBlueprintId, setPersistedBlueprintId] = useState<string | null>(null)
  const [blueprintLoaded, setBlueprintLoaded] = useState(false)
  const [blueprintLoadError, setBlueprintLoadError] = useState<string | null>(null)
  const [persistenceError, setPersistenceError] = useState<string | null>(null)
  const [isPersisting, setIsPersisting] = useState(false)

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

  const restoreBlueprint = useCallback((saved: Blueprint) => {
    setPersistedBlueprint(saved)
    setLocked(saved.locked ?? false)
    setTotalMarks(saved.lockedTotalMarks ?? saved.totalMarks)
    setPaperMarks(saved.lockedTotalMarks ?? saved.totalMarks)

    const savedPattern = findPattern(saved.lockedPatternValue ?? saved.patternId)
    if (savedPattern) setPatternValue(savedPattern.value)

    const isCustom = saved.patternId === "custom" || Boolean(saved.sections?.length)
    setCustomMode(isCustom)
    setSections(saved.sections ?? [])
    setUnitDistribution(saved.unitDistribution ?? [])
    setBloomDistribution(saved.bloomDistribution ?? [])
    setCoDistribution(saved.coDistribution ?? [])
    setUnitDistEnabled(saved.unitDistributionEnabled ?? true)
    setBloomDistEnabled(saved.bloomDistributionEnabled ?? false)
    setCoDistEnabled(saved.coDistributionEnabled ?? false)
  }, [setPaperMarks])

  useEffect(() => {
    defaultBlueprintSettings.current = { marks: initialMarks, pattern: initialPattern }
  }, [initialMarks, initialPattern])

  useEffect(() => {
    const defaults = defaultBlueprintSettings.current
    let active = true
    setBlueprintLoaded(false)
    setBlueprintLoadError(null)
    setPersistenceError(null)
    setPersistedBlueprint(null)
    setPersistedBlueprintId(null)
    setSubjectMismatch(false)
    setLocked(false)
    setCustomMode(false)
    setSections([])
    setUnitDistribution([])
    setBloomDistribution([])
    setCoDistribution([])
    setTotalMarks(defaults.marks)
    setPatternValue(defaults.pattern)

    if (!selectedSubjectId) {
      setBlueprintLoaded(true)
      return () => {
        active = false
      }
    }

    async function loadSavedBlueprint() {
      try {
        const { blueprints } = await apiGetBlueprints({ subjectId: selectedSubjectId, limit: 100 })
        if (!active) return

        const savedApiBlueprint = blueprints[0]
        const saved = savedApiBlueprint
          ? blueprintFromApi(savedApiBlueprint)
          : loadBlueprint(selectedSubjectId)

        if (saved) {
          restoreBlueprint(saved)
          if (savedApiBlueprint) {
            setPersistedBlueprintId(savedApiBlueprint._id)
            saveBlueprint(saved)
          }
        } else {
          setLocked(false)
          setCustomMode(false)
          setSections([])
          setUnitDistribution([])
          setBloomDistribution([])
          setCoDistribution([])
          setTotalMarks(defaults.marks)
          setPatternValue(defaults.pattern)
        }
        setBlueprintLoaded(true)
      } catch (error) {
        if (!active) return
        setBlueprintLoadError(
          error instanceof Error ? error.message : "Failed to load saved blueprint",
        )
        const localDraft = loadBlueprint(selectedSubjectId)
        if (localDraft) {
          restoreBlueprint({ ...localDraft, locked: false })
        }
        setLocked(false)
        setBlueprintLoaded(true)
      }
    }

    loadSavedBlueprint()
    return () => {
      active = false
    }
  }, [restoreBlueprint, selectedSubjectId])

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
    if (
      locked &&
      persistedBlueprint?.locked &&
      (customMode
        ? persistedBlueprint.lockedPatternValue !== "custom"
        : patternValue !== persistedBlueprint.lockedPatternValue)
    ) {
      setLocked(false)
    }
  }, [
    locked,
    subjectMismatch,
    selectedSubjectId,
    effectiveTotalMarks,
    patternValue,
    persistedBlueprint,
    customMode,
  ])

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

  const saveToBackend = useCallback(async (bp: Blueprint): Promise<ApiBlueprint> => {
    if (!selectedSubjectId || !effectiveTotalMarks) {
      throw new Error("Select a subject and total marks before saving the blueprint")
    }

    const rows = bp.sections?.map((section) => ({
      label: section.label,
      questionCount: section.questionCount,
      marksPerQuestion: section.marksPerQuestion,
      questionType: section.questionType,
    })) ?? bp.questionGroups.map((group) => {
      const questionCount = Math.max(1, group.questions[0]?.subQuestions.length ?? 1)
      return {
        label: group.unit || `Group ${group.number}`,
        questionCount,
        marksPerQuestion:
          group.questions[0]?.subQuestions[0]?.marks ??
          Math.max(1, Math.round(group.totalMarks / questionCount)),
        questionType: "short-answer",
      }
    })

    const data: ApiBlueprintInput = {
      name: customMode ? "Custom Blueprint" : `${bp.patternLabel} Blueprint`,
      description: "",
      subjectId: selectedSubjectId,
      totalMarks: effectiveTotalMarks,
      rows,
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
      locked: true,
      lockedPatternValue: customMode ? "custom" : patternValue,
      lockedTotalMarks: effectiveTotalMarks,
      sections: bp.sections,
      unitDistribution: bp.unitDistribution,
      bloomDistribution: bp.bloomDistribution,
      coDistribution: bp.coDistribution,
      feasibility: bp.feasibility,
      unitDistributionEnabled: bp.unitDistributionEnabled,
      bloomDistributionEnabled: bp.bloomDistributionEnabled,
      coDistributionEnabled: bp.coDistributionEnabled,
    }

    const response = persistedBlueprintId
      ? await apiUpdateBlueprint(persistedBlueprintId, data)
      : await apiCreateBlueprint(data)

    return response.blueprint
  }, [customMode, effectiveTotalMarks, patternValue, persistedBlueprintId, selectedSubjectId])

  const handleLock = useCallback(async () => {
    if (!selectedSubjectId || !effectiveTotalMarks || blueprintLoadError || isPersisting) return

    const blueprintToSave: Blueprint = {
      ...blueprint,
      locked: true,
      lockedPatternValue: customMode ? "custom" : patternValue,
      lockedTotalMarks: effectiveTotalMarks,
    }

    setIsPersisting(true)
    setPersistenceError(null)
    try {
      const saved = await saveToBackend(blueprintToSave)
      const restored = blueprintFromApi(saved)
      setPersistedBlueprintId(saved._id)
      setPersistedBlueprint(restored)
      setLocked(true)
      setPaperMarks(saved.lockedTotalMarks ?? saved.totalMarks)
      saveBlueprint(restored)
    } catch (error) {
      setPersistenceError(error instanceof Error ? error.message : "Failed to save blueprint")
    } finally {
      setIsPersisting(false)
    }
  }, [
    blueprint,
    blueprintLoadError,
    customMode,
    effectiveTotalMarks,
    isPersisting,
    patternValue,
    saveToBackend,
    selectedSubjectId,
    setPaperMarks,
  ])

  const handleEdit = useCallback(async () => {
    if (persistedBlueprintId) {
      setIsPersisting(true)
      setPersistenceError(null)
      try {
        const { blueprint: saved } = await apiUpdateBlueprint(persistedBlueprintId, { locked: false })
        const restored = blueprintFromApi(saved)
        setPersistedBlueprint(restored)
        saveBlueprint(restored)
      } catch (error) {
        setPersistenceError(error instanceof Error ? error.message : "Failed to unlock blueprint")
        return
      } finally {
        setIsPersisting(false)
      }
    }
    setLocked(false)
  }, [persistedBlueprintId])

  useEffect(() => {
    if (!blueprintLoaded || !selectedSubjectId) return
    const blueprintWithLock = {
      ...blueprint,
      locked,
      lockedPatternValue: locked ? (customMode ? "custom" : patternValue) : undefined,
      lockedTotalMarks: locked ? effectiveTotalMarks ?? undefined : undefined,
    }
    saveBlueprint(blueprintWithLock)
  }, [
    blueprint,
    blueprintLoaded,
    customMode,
    effectiveTotalMarks,
    locked,
    patternValue,
    selectedSubjectId,
  ])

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
      {blueprintLoadError ? (
        <motion.div variants={item} role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Could not verify the saved blueprint with the server: {blueprintLoadError}
        </motion.div>
      ) : null}
      {persistenceError ? (
        <motion.div variants={item} role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {persistenceError}
        </motion.div>
      ) : null}
      {isPersisting ? (
        <motion.div variants={item} role="status" className="text-sm text-muted-foreground">
          Saving blueprint…
        </motion.div>
      ) : null}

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
              subjectUnits={activeSubject?.units}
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
              courseOutcomes={
                activeSubject?.courseOutcomes ?? activeSubject?.syllabus?.courseOutcomes
              }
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
            <BlueprintPreview blueprint={blueprint} subjectName={activeSubject?.name} />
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
          onEdit={handleEdit}
          onLock={handleLock}
          onGenerate={handleGenerate}
          disabled={
            !blueprintLoaded ||
            isPersisting ||
            Boolean(blueprintLoadError) ||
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