import { useEffect, useMemo, useRef, useState } from "react"
import { motion, type Variants } from "framer-motion"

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
import { apiGetQuestions, apiGetSharedQuestions, type ApiQuestion, ApiError } from "@/lib/api"
import type { Question } from "@/lib/question-bank"
import { AlertCircle } from "lucide-react"
import {
  AVAILABLE_YEARS,
  getSemesterOptions,
  getSubjectOptions,
  getSubjectById,
} from "@/lib/academic-subjects"
import { TOTAL_MARKS_PRESETS } from "@/lib/blueprint"
import { Select } from "@/components/ui/select"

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

function apiQuestionToQuestion(question: ApiQuestion): Question {
  return {
    id: question._id,
    text: question.questionText,
    modelAnswer: "",
    subject: question.subjectId,
    subjectId: question.subjectId,
    unit: question.unit ?? "",
    bloomLevel: question.bloomLevel && question.bloomLevel !== "Unclassified" ? question.bloomLevel.toLowerCase() as Question["bloomLevel"] : "understand",
    difficulty: "medium",
    marks: Number(question.marks ?? 0),
    type: question.questionType ? question.questionType.toLowerCase().replace(/\s+/g, "-") as Question["type"] : "short-answer",
    status: question.reviewStatus === "Approved" || question.reviewStatus === "Reviewed" ? "ready" : question.reviewStatus === "Rejected" ? "archived" : "draft",
    verificationStatus: question.reviewStatus === "Approved" || question.reviewStatus === "Reviewed" ? "verified" : question.reviewStatus === "Rejected" ? "needs-review" : "pending",
    co: question.courseOutcome ?? "Unmapped",
    keywords: [],
    source: question.sourceInstitution ?? "Source paper",
    sourcePaperId: question.sourcePaperId ?? undefined,
    sourceInstitution: question.sourceInstitution ?? undefined,
    sourceExamType: question.sourceExamType as any,
    sourceSession: question.sourceSession as any,
    sourceYear: question.sourceYear ?? undefined,
    topic: question.topic ?? undefined,
    extractionStatus: question.extractionStatus === "Verified" ? "verified" : question.extractionStatus === "Extracted" ? "pending" : "unavailable",
    sourcePage: question.sourcePage ? Number(question.sourcePage) : undefined,
    questionNumber: question.questionNumber ?? undefined,
    createdAt: question.createdAt ?? new Date().toISOString(),
    updatedAt: question.updatedAt ?? new Date().toISOString(),
    usageCount: 0,
    teacherNotes: "",
    usageHistory: [],
    recentEdits: [],
  }
}

export function GeneratePaperPage() {
  const { selectedSubjectId, activeSubject, paperMarks, setSelectedSubject, setPaperMarks, selectedYear, selectedSemester } = useWorkspace()
  const [set, setSet] = useState<PaperSet>("A")
  const [status, setStatus] = useState<"idle" | "generating" | "ready" | "error">("idle")
  const [stage, setStage] = useState(0)
  const [progress, setProgress] = useState(0)
  const [editedPaper, setEditedPaper] = useState<GeneratedPaper | null>(null)
  const [originalPaper, setOriginalPaper] = useState<GeneratedPaper | null>(null)
  const [runId, setRunId] = useState(0)
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(null)
  const [generationError, setGenerationError] = useState<string | null>(null)

  const [realQuestions, setRealQuestions] = useState<Question[]>([])
  const generationQuestionsRef = useRef<Question[]>([])

  // Local state for subject selection UI (when not yet selected)
  const [localYear, setLocalYear] = useState<number | null>(selectedYear)
  const [localSemester, setLocalSemester] = useState<number | null>(selectedSemester)
  const [localSubjectId, setLocalSubjectId] = useState<string>("")
  const [localPaperMarks, setLocalPaperMarks] = useState<number>(paperMarks || 70)

  useEffect(() => {
    if (selectedYear !== null) setLocalYear(selectedYear)
  }, [selectedYear])

  useEffect(() => {
    if (selectedSemester !== null) setLocalSemester(selectedSemester)
  }, [selectedSemester])

  useEffect(() => {
    if (selectedSubjectId) setLocalSubjectId(selectedSubjectId)
  }, [selectedSubjectId])

  useEffect(() => {
    if (paperMarks) setLocalPaperMarks(paperMarks)
  }, [paperMarks])

  const effectiveSubjectId = selectedSubjectId || localSubjectId
  const effectivePaperMarks = paperMarks || localPaperMarks
  const effectiveYear = selectedYear ?? localYear
  const effectiveSemester = selectedSemester ?? localSemester

  console.log("[PAPER MARK DEBUG] effectivePaperMarks computed", { paperMarks, localPaperMarks, effectivePaperMarks, selectedSubjectId, localSubjectId })

  const availableSemesters = useMemo(() => {
    if (!effectiveYear) return []
    return getSemesterOptions(effectiveYear)
  }, [effectiveYear])

  const availableSubjects = useMemo(() => {
    if (!effectiveYear || !effectiveSemester) return []
    return getSubjectOptions(effectiveYear, effectiveSemester)
  }, [effectiveYear, effectiveSemester])

  const selectedSubject = useMemo(() => {
    if (!effectiveSubjectId) return null
    return getSubjectById(effectiveSubjectId) ?? null
  }, [effectiveSubjectId])

  useEffect(() => {
    let active = true

    async function loadQuestions() {
      if (!effectiveSubjectId) {
        setRealQuestions([])
        return
      }

      try {
        const response = await apiGetQuestions({ subjectId: effectiveSubjectId, limit: 100 })
        if (!active) return
        setRealQuestions(response.questions.map(apiQuestionToQuestion))
      } catch {
        if (active) {
          setRealQuestions([])
        }
      }
    }

    loadQuestions()
    return () => {
      active = false
    }
  }, [effectiveSubjectId])

  const subjectQuestions = useMemo(() => {
    if (!effectiveSubjectId) return []
    return realQuestions.filter((q) => q.subject === effectiveSubjectId || q.subjectId === effectiveSubjectId)
  }, [effectiveSubjectId, realQuestions])

  function handleYearChange(year: number) {
    setLocalYear(year)
    setLocalSemester(null)
    setLocalSubjectId("")
    if (!selectedYear) {
      setSelectedSubject(year, 0, "")
    }
  }

  function handleSemesterChange(semester: number) {
    setLocalSemester(semester)
    setLocalSubjectId("")
    if (selectedYear && !selectedSemester) {
      setSelectedSubject(selectedYear, semester, "")
    }
  }

  function handleSubjectChange(subjectId: string) {
    setLocalSubjectId(subjectId)
    const subject = getSubjectById(subjectId)
    if (subject && effectiveYear && effectiveSemester) {
      setSelectedSubject(effectiveYear, effectiveSemester, subjectId)
    }
  }

  function handleMarksChange(marks: number) {
    setLocalPaperMarks(marks)
    setPaperMarks(marks)
  }

  async function ensureQuestionsLoaded() {
    console.log("[GeneratePaper DEBUG] ensureQuestionsLoaded called", { effectiveSubjectId, subjectQuestionsCount: subjectQuestions.length })
    if (subjectQuestions.length > 0) return subjectQuestions
    if (!effectiveSubjectId) {
      console.log("[GeneratePaper DEBUG] no effectiveSubjectId")
      return []
    }
    try {
      console.log("[GeneratePaper DEBUG] fetching questions for", effectiveSubjectId)
      const response = await apiGetSharedQuestions({ subjectId: effectiveSubjectId, limit: 100 })
      console.log("[GeneratePaper DEBUG] API response", response)
      const mapped = response.questions.map(apiQuestionToQuestion)
      console.log("[GeneratePaper DEBUG] mapped questions count", mapped.length)
      setRealQuestions(mapped)
      setGenerationError(null)
      const filtered = mapped.filter((q) => q.subject === effectiveSubjectId || q.subjectId === effectiveSubjectId)
      console.log("[GeneratePaper DEBUG] filtered count", filtered.length)
      return filtered
    } catch (err) {
      console.error("[GeneratePaper DEBUG] API fetch failed", err)
      if (err instanceof ApiError && err.status === 401) {
        setGenerationError("Authentication required. Please log in.")
      }
      return []
    }
  }

  async function startGenerate() {
    console.log("[PAPER MARK DEBUG] startGenerate called", { effectiveSubjectId, effectivePaperMarks, selectedSubjectId, paperMarks, localPaperMarks })
    if (!effectiveSubjectId || !effectivePaperMarks) return
    const questions = await ensureQuestionsLoaded()
    console.log("[GeneratePaper DEBUG] questions for generation", questions.length)
    if (questions.length === 0) {
      setGenerationError("Questions are available, but none have been approved and verified for generation yet. Review and verify questions in the Question Bank.")
      setStatus("error")
      return
    }
    // No longer require source marks; blueprint will provide slot marks
    setGenerationError(null)
    generationQuestionsRef.current = questions
    setRealQuestions(questions)
    setStatus("generating")
    setProgress(0)
    setStage(0)
    setRunId((current) => current + 1)
  }

  useEffect(() => {
    if (status !== "generating") return
    if (!effectiveSubjectId || !effectivePaperMarks) return
    let elapsed = 0
    const interval = window.setInterval(() => {
      elapsed += 40
      const percent = Math.min(100, (elapsed / GENERATION_DURATION) * 100)
      setProgress(percent)
      setStage(Math.min(3, Math.floor((elapsed / GENERATION_DURATION) * 4)))
      if (elapsed >= GENERATION_DURATION) {
        window.clearInterval(interval)
        try {
          console.log("[PAPER MARK DEBUG] Calling generatePaper with", { effectiveSubjectId, effectivePaperMarks, set, questionCount: generationQuestionsRef.current.length })
          const generated = generatePaper(effectiveSubjectId, effectivePaperMarks, set, generationQuestionsRef.current)
          console.log("[PAPER MARK DEBUG] Generated paper result", {
            set: generated.set,
            metadataMaxMarks: generated.metadata.maximumMarks,
            blueprintMaxMarks: generated.blueprint?.maximumMarks,
            blueprintTotalMarks: generated.blueprint?.totalMarks,
            blueprintPatternId: generated.blueprint?.patternId,
            questionGroups: generated.questionGroups.map(g => ({ unit: g.unit, type: g.type, totalMarks: g.totalMarks, questionMarks: g.questions.map(q => q.marks) })),
            computedTotal: generated.questionGroups.reduce((sum, g) => sum + (g.type === "choice" ? g.questions[0]?.marks ?? 0 : g.questions.reduce((s, q) => s + q.marks, 0)), 0)
          })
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
  }, [status, runId, effectiveSubjectId, effectivePaperMarks, set])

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
      {generationError && (
        <motion.div variants={item} className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 flex items-start gap-3 text-sm text-destructive">
          <AlertCircle className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-medium">Unable to generate paper</p>
            <p className="mt-1">{generationError}</p>
          </div>
        </motion.div>
      )}

      {activeSubject && !generationError && (
        <motion.div variants={item} className="text-xs text-muted-foreground">
          Active subject: <strong>{activeSubject.name}</strong> ({activeSubject.code}) · Semester {activeSubject.semester}
        </motion.div>
      )}

      {(effectiveSubjectId && effectivePaperMarks) ? (
        <>
          <motion.div variants={item}>
            <GeneratePaperHero maximumMarks={effectivePaperMarks} set={set} />
          </motion.div>

          <motion.div variants={item}>
            <div className="rounded-2xl border border-border/60 bg-muted/30 px-5 py-3 text-[13px] text-muted-foreground">
              Using Question Bank · Target: {effectivePaperMarks} marks · Set {set}
            </div>
          </motion.div>

          <motion.div variants={item}>
            <PaperSetSelector value={set} onChange={handleSetChange} status={status} onGenerate={startGenerate} />
          </motion.div>

          <motion.div variants={item} className="rounded-lg border border-border/60 bg-muted/30 p-4 text-sm text-muted-foreground">
            <p className="font-medium mb-2">PaperFlow automatically prepares the paper using:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Syllabus & approved Question Bank</li>
              <li>Bloom / CO metadata where available</li>
            </ul>
            <p className="mt-3">
              <a href="/workspace/blueprint" className="text-primary hover:underline underline-offset-1">
                Advanced: Customize Blueprint
              </a>{" "}
              (optional)
            </p>
          </motion.div>

          {status === "generating" ? (
            <motion.div variants={item}>
              <GenerationProgress maximumMarks={effectivePaperMarks} set={set} stage={stage} progress={progress} />
            </motion.div>
          ) : null}

          {(status === "ready" && editedPaper) ? (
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
        <motion.div variants={item} className="space-y-6">
          <motion.div variants={item} className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Select Subject & Paper Marks</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Choose your academic subject and paper marks to generate a question paper automatically.
            </p>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Academic Year</label>
                <Select
                  value={effectiveYear?.toString() || ""}
                  onValueChange={(v) => handleYearChange(Number(v))}
                  options={AVAILABLE_YEARS.map((y) => ({ value: y.value.toString(), label: y.label }))}
                  placeholder="Select year"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Semester</label>
                <Select
                  value={effectiveSemester?.toString() || ""}
                  onValueChange={(v) => handleSemesterChange(Number(v))}
                  disabled={!effectiveYear}
                  options={availableSemesters.map((s) => ({ value: s.value.toString(), label: s.label }))}
                  placeholder="Select semester"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-medium text-foreground">Subject</label>
                <Select
                  value={localSubjectId}
                  onValueChange={handleSubjectChange}
                  disabled={!effectiveYear || !effectiveSemester}
                  options={availableSubjects.map((s) => ({ value: s.value, label: s.label }))}
                  placeholder="Select subject"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Paper Marks</label>
                <Select
                  value={localPaperMarks.toString()}
                  onValueChange={(v) => handleMarksChange(Number(v))}
                  options={TOTAL_MARKS_PRESETS.map((m) => ({ value: m.toString(), label: `${m} Marks` }))}
                  placeholder="Select marks"
                />
              </div>
            </div>

            {effectiveSubjectId && effectivePaperMarks && (
              <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-sm font-medium text-primary">Ready to generate</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Subject: <strong>{selectedSubject?.name}</strong> · Marks: <strong>{effectivePaperMarks}</strong>
                </p>
              </div>
            )}
          </motion.div>

          {(effectiveSubjectId && effectivePaperMarks) && (
            <motion.div variants={item}>
              <PaperSetSelector value={set} onChange={handleSetChange} status={status} onGenerate={startGenerate} />
            </motion.div>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}
