import { useEffect, useMemo, useState } from "react"
import { motion, type Variants } from "framer-motion"

import { buildBlueprint, loadBlueprint } from "@/lib/blueprint"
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
  const [set, setSet] = useState<PaperSet>("A")
  const [status, setStatus] = useState<"idle" | "generating" | "ready">("idle")
  const [stage, setStage] = useState(0)
  const [progress, setProgress] = useState(0)
  const [editedPaper, setEditedPaper] = useState<GeneratedPaper | null>(null)
  const [originalPaper, setOriginalPaper] = useState<GeneratedPaper | null>(null)
  const [runId, setRunId] = useState(0)
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(null)

  const blueprint = useMemo(
    () => loadBlueprint() ?? buildBlueprint("rtmnu-btech-70"),
    [],
  )

  useEffect(() => {
    if (status !== "generating") return
    let elapsed = 0
    const interval = window.setInterval(() => {
      elapsed += 40
      const percent = Math.min(100, (elapsed / GENERATION_DURATION) * 100)
      setProgress(percent)
      setStage(Math.min(3, Math.floor((elapsed / GENERATION_DURATION) * 4)))
      if (elapsed >= GENERATION_DURATION) {
        window.clearInterval(interval)
        const generated = generatePaper(blueprint, set)
        const cloned = structuredClone(generated)
        setOriginalPaper(cloned)
        setEditedPaper(cloned)
        setProgress(100)
        setStage(3)
        setStatus("ready")
      }
    }, 40)
    return () => window.clearInterval(interval)
  }, [status, runId, blueprint, set])

  function startGenerate() {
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
      <motion.div variants={item}>
        <GeneratePaperHero maximumMarks={blueprint.maximumMarks} set={set} />
      </motion.div>

      <motion.div variants={item}>
        <div className="rounded-2xl border border-border/60 bg-muted/30 px-5 py-3 text-[13px] text-muted-foreground">
          Pattern: {blueprint.patternLabel} · {blueprint.questionGroups.length} groups · {blueprint.maximumMarks} marks · Set {set}
        </div>
      </motion.div>

      <motion.div variants={item}>
        <PaperSetSelector value={set} onChange={handleSetChange} status={status} onGenerate={startGenerate} />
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
    </motion.div>
  )
}
