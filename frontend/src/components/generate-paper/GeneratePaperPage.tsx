import { useEffect, useMemo, useState } from "react"
import { motion, type Variants } from "framer-motion"

import { loadBlueprint } from "@/lib/blueprint"
import {
  downloadPaper,
  generatePaper,
  type GeneratedPaper,
  type PaperSet,
} from "@/lib/generate-paper"
import { GeneratePaperHero } from "@/components/generate-paper/GeneratePaperHero"
import { GenerationProgress } from "@/components/generate-paper/GenerationProgress"
import { PaperEditor } from "@/components/generate-paper/PaperEditor"
import { PaperSetSelector } from "@/components/generate-paper/PaperSetSelector"
import { useWorkspace } from "@/contexts/WorkspaceContext"
import { SEED_QUESTIONS } from "@/lib/question-bank"
import { AlertCircle } from "lucide-react"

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

const GENERATION_DURATION = 3600

export function GeneratePaperPage() {
  const { selectedSubjectId, activeSubject } = useWorkspace()
  const [set, setSet] = useState<PaperSet>("A")
  const [status, setStatus] = useState<"idle" | "generating" | "ready" | "error">("idle")
  const [stage, setStage] = useState(0)
  const [progress, setProgress] = useState(0)
  const [editedPaper, setEditedPaper] = useState<GeneratedPaper | null>(null)
  const [originalPaper, setOriginalPaper] = useState<GeneratedPaper | null>(null)
  const [runId, setRunId] = useState(0)
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(null)
  const [subjectMismatch, setSubjectMismatch] = useState(false)
  const [generationError, setGenerationError] = useState<string | null>(null)
  const [blueprintNotLocked, setBlueprintNotLocked] = useState(false)
  const [noValidBlueprint, setNoValidBlueprint] = useState(false)

  // Filter questions for the selected subject
  const subjectQuestions = useMemo(() => {
    if (!selectedSubjectId) return []
    return SEED_QUESTIONS.filter(q => q.subject === selectedSubjectId || q.subjectId === selectedSubjectId)
  }, [selectedSubjectId])

  const persistedBlueprint = useMemo(() => loadBlueprint(), [])
  useEffect(() => {
    if (persistedBlueprint && selectedSubjectId && persistedBlueprint.subjectId && persistedBlueprint.subjectId !== selectedSubjectId) {
      setSubjectMismatch(true)
    } else {
      setSubjectMismatch(false)
    }
    // Check if blueprint is locked and valid
    if (persistedBlueprint && persistedBlueprint.locked) {
      const patternValid = persistedBlueprint.lockedPatternValue === persistedBlueprint.patternId
      const marksValid = persistedBlueprint.lockedTotalMarks === persistedBlueprint.totalMarks
      const subjectValid = !selectedSubjectId || persistedBlueprint.subjectId === selectedSubjectId
      if (patternValid && marksValid && subjectValid) {
        setBlueprintNotLocked(false)
        setNoValidBlueprint(false)
      } else {
        setBlueprintNotLocked(true)
        setNoValidBlueprint(true)
      }
    } else {
      setBlueprintNotLocked(true)
      setNoValidBlueprint(true)
    }
  }, [persistedBlueprint, selectedSubjectId])

  const blueprint = useMemo(
    () => loadBlueprint(),
    [],
  )

  useEffect(() => {
    if (status !== "generating") return
    if (!blueprint) return
    let elapsed = 0
    const interval = window.setInterval(() => {
      elapsed += 40
      const percent = Math.min(100, (elapsed / GENERATION_DURATION) * 100)
      setProgress(percent)
      setStage(Math.min(3, Math.floor((elapsed / GENERATION_DURATION) * 4)))
      if (elapsed >= GENERATION_DURATION) {
        window.clearInterval(interval)
        try {
          const generated = generatePaper(blueprint, set, selectedSubjectId ?? undefined, subjectQuestions)
          const cloned = structuredClone(generated)
          setOriginalPaper(cloned)
          setEditedPaper(cloned)
          setProgress(100)
          setStage(3)
          setStatus("ready")
        } catch (err) {
          const message = err instanceof Error ? err.message : "Generation failed"
          setGenerationError(message)
          setStatus("error")
        }
      }
    }, 40)
    return () => window.clearInterval(interval)
  }, [status, runId, blueprint, set, selectedSubjectId, subjectQuestions])

  function startGenerate() {
    if (subjectMismatch || !selectedSubjectId) return
    if (!blueprint || !blueprint.locked) {
      setGenerationError("No valid locked blueprint. Please create and lock a blueprint first.")
      setStatus("error")
      return
    }
    if (subjectQuestions.length === 0) {
      setGenerationError("No questions are currently available for this subject. Add or extract questions into the Question Bank before generating the paper.")
      setStatus("error")
      return
    }
    setGenerationError(null)
    setStatus("generating")
    setProgress(0)
    setStage(0)
    setRunId((current) => current + 1)
  }

  function handleSetChange(next: PaperSet) {
    setSet(next)
    if (status === "ready") startGenerate()
  }

  function handleDownload(format: "pdf" | "docx") {
    if (!editedPaper || downloading !== null) return
    setDownloading(format)
    window.setTimeout(() => {
      downloadPaper(editedPaper, format)
      setDownloading(null)
    }, 900)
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

      {generationError && (
        <motion.div variants={item} className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 flex items-start gap-3 text-sm text-destructive">
          <AlertCircle className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-medium">Unable to generate paper</p>
            <p className="mt-1">{generationError}</p>
          </div>
        </motion.div>
      )}

      {blueprintNotLocked && !subjectMismatch && !generationError && (
        <motion.div variants={item} className="rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
          <strong>Blueprint not locked.</strong> Please lock a valid blueprint in the Blueprint page before generating a paper.
        </motion.div>
      )}

      {noValidBlueprint && !subjectMismatch && !generationError && !blueprintNotLocked && (
        <motion.div variants={item} className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <strong>No valid blueprint found.</strong> Please create and lock a blueprint in the Blueprint page before generating a paper.
        </motion.div>
      )}

      {activeSubject && !subjectMismatch && !generationError && !blueprintNotLocked && !noValidBlueprint && (
        <motion.div variants={item} className="text-xs text-muted-foreground">
          Active subject: <strong>{activeSubject.name}</strong> ({activeSubject.code}) · Semester {activeSubject.semester}
        </motion.div>
      )}

      {blueprint ? (
        <>
          <motion.div variants={item}>
            <GeneratePaperHero maximumMarks={blueprint.maximumMarks} set={set} />
          </motion.div>

          <motion.div variants={item}>
            <div className="rounded-2xl border border-border/60 bg-muted/30 px-5 py-3 text-[13px] text-muted-foreground">
              Pattern: {blueprint.patternLabel} · {blueprint.questionGroups.length} groups · {blueprint.maximumMarks} marks · Set {set}
            </div>
          </motion.div>

          <motion.div variants={item}>
            <PaperSetSelector value={set} onChange={handleSetChange} status={status} onGenerate={startGenerate} blueprintLocked={!blueprintNotLocked} />
          </motion.div>

          {status === "generating" ? (
            <motion.div variants={item}>
              <GenerationProgress blueprint={blueprint} set={set} stage={stage} progress={progress} />
            </motion.div>
          ) : null}

          {status === "ready" && editedPaper ? (
            <motion.div variants={item}>
              <PaperEditor
                paper={editedPaper}
                originalPaper={originalPaper ?? undefined}
                onChange={setEditedPaper}
                onDownload={handleDownload}
                onGenerateAnother={startGenerate}
                downloading={downloading}
              />
            </motion.div>
          ) : null}
        </>
      ) : (
        <motion.div variants={item} className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No blueprint loaded. Please create and lock a blueprint in the Blueprint page first.
          </p>
        </motion.div>
      )}
    </motion.div>
  )
}
