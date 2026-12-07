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
import { AIQuestionGenerator } from "@/components/generate-paper/AIQuestionGenerator"
import { useWorkspace } from "@/contexts/WorkspaceContext"
import { apiGetSharedQuestions, type ApiQuestion, ApiError, apiCreateBlueprint, apiCreateGeneratedPaper, apiUpdateGeneratedPaper } from "@/lib/api"
import type { Question } from "@/lib/question-bank"
import type { AiGeneratedQuestion } from "@/lib/api"
import { AlertCircle, ShieldCheck, Sparkles, Brain } from "lucide-react"
import {
  AVAILABLE_YEARS,
  getSemesterOptions,
  getSubjectOptions,
  getSubjectById,
} from "@/lib/academic-subjects"
import { TOTAL_MARKS_PRESETS } from "@/lib/blueprint"
import { Select } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { loadBlueprint } from "@/lib/blueprint"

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

function blueprintRowQuestionType(questionType?: Question["type"]): string {
  switch (questionType) {
    case "mcq":
      return "mcq"
    case "long-answer":
      return "long-answer"
    case "true-false":
    case "fill-blank":
      return "very-short-answer"
    case "short-answer":
    case "numerical":
    default:
      return "short-answer"
  }
}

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
  const { selectedSubjectId, activeSubject, activeWorkspace, paperMarks, setSelectedSubject, setPaperMarks, selectedYear, selectedSemester } = useWorkspace()
  const [set, setSet] = useState<PaperSet>("A")
  const [status, setStatus] = useState<"idle" | "generating" | "ready" | "error">("idle")
  const [stage, setStage] = useState(0)
  const [progress, setProgress] = useState(0)
  const [editedPaper, setEditedPaper] = useState<GeneratedPaper | null>(null)
  const [originalPaper, setOriginalPaper] = useState<GeneratedPaper | null>(null)
  const [runId, setRunId] = useState(0)
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(null)
  const [generationError, setGenerationError] = useState<string | null>(null)
  const [persistenceError, setPersistenceError] = useState<string | null>(null)
  const [paperId, setPaperId] = useState<string | null>(null)

  // AI Question Generator state
  const [aiGeneratorOpen, setAiGeneratorOpen] = useState(false)

  const [realQuestions, setRealQuestions] = useState<Question[]>([])
  const generationQuestionsRef = useRef<Question[]>([])

  // Use context values directly - no local state duplication
  // Local state only used as fallback when context is not set
  const effectiveSubjectId = selectedSubjectId
  const effectivePaperMarks = paperMarks || 70
  const effectiveYear = selectedYear
  const effectiveSemester = selectedSemester

  console.log("[PAPER MARK DEBUG] effective values", { effectiveSubjectId, effectivePaperMarks, effectiveYear, effectiveSemester, selectedSubjectId, paperMarks, selectedYear, selectedSemester })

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
    return activeSubject ?? getSubjectById(effectiveSubjectId) ?? null
  }, [activeSubject, effectiveSubjectId])

  // Check if a locked blueprint is available for the current subject and marks
  const hasLockedBlueprint = useMemo(() => {
    if (!effectiveSubjectId || !effectivePaperMarks) return false
    const bp = loadBlueprint(effectiveSubjectId)
    return !!(
      bp &&
      bp.locked &&
      bp.subjectId === effectiveSubjectId &&
      bp.totalMarks === effectivePaperMarks &&
      bp.lockedPatternValue === bp.patternId &&
      bp.lockedTotalMarks === bp.totalMarks
    )
  }, [effectiveSubjectId, effectivePaperMarks])

  const subjectQuestions = useMemo(() => {
    if (!effectiveSubjectId) return []
    return realQuestions.filter((q) => q.subject === effectiveSubjectId || q.subjectId === effectiveSubjectId)
  }, [effectiveSubjectId, realQuestions])

  // Load approved+verified questions when subject changes
  useEffect(() => {
    let active = true

    async function loadSharedQuestions() {
      if (!effectiveSubjectId) {
        setRealQuestions([])
        return
      }

      try {
        const response = await apiGetSharedQuestions({ subjectId: effectiveSubjectId, limit: 100 })
        if (!active) return
        setRealQuestions(response.questions.map(apiQuestionToQuestion))
        setGenerationError(null)
      } catch (err) {
        if (!active) return
        if (err instanceof ApiError && err.status === 401) {
          setGenerationError("Authentication required. Please log in.")
        } else {
          setGenerationError("Failed to load approved questions for this subject.")
        }
        setRealQuestions([])
      }
    }

    loadSharedQuestions()
    return () => { active = false }
  }, [effectiveSubjectId])

  function handleYearChange(year: number) {
    setSelectedSubject(year, 0, "")
  }

  function handleSemesterChange(semester: number) {
    if (effectiveYear) {
      setSelectedSubject(effectiveYear, semester, "")
    }
  }

  function handleSubjectChange(subjectId: string) {
    const subject = getSubjectById(subjectId)
    if (subject && effectiveYear && effectiveSemester) {
      setSelectedSubject(effectiveYear, effectiveSemester, subjectId)
    }
  }

  function handleMarksChange(marks: number) {
    setPaperMarks(marks)
  }

  async function startGenerate() {
    console.log("[PAPER MARK DEBUG] startGenerate called", { effectiveSubjectId, effectivePaperMarks, selectedSubjectId, paperMarks })
    if (!effectiveSubjectId || !effectivePaperMarks) return
    const questions = subjectQuestions
    console.log("[GeneratePaper DEBUG] questions for generation", questions.length)
    if (questions.length === 0) {
      setGenerationError("No approved and verified questions available for this subject. Please add and approve questions in the Question Bank.")
      setStatus("error")
      return
    }
    // No longer require source marks; blueprint will provide slot marks
    setGenerationError(null)
    setPersistenceError(null)
    setPaperId(null)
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
          const generated = generatePaper(
            effectiveSubjectId,
            effectivePaperMarks,
            set,
            generationQuestionsRef.current,
            selectedSubject?.units ?? [],
          )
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

  // Persist generated paper to backend once ready
  useEffect(() => {
    if (status === "ready" && editedPaper && !paperId) {
      const currentPaper = editedPaper
      let cancelled = false
      async function persist() {
        if (!currentPaper) return
        try {
          // Create blueprint first
          const blueprintPayload = {
            name: `Auto blueprint for ${currentPaper.metadata.subject}`,
            description: "Auto-generated blueprint",
            subjectId: effectiveSubjectId,
            totalMarks: currentPaper.metadata.maximumMarks,
            rows: currentPaper.questionGroups.map(g => ({
              label: g.unit,
              questionCount: g.type === "choice" ? 1 : g.questions.length,
              marksPerQuestion: g.type === "choice" ? g.questions[0]?.marks ?? 0 : g.questions.reduce((s,q)=>s+q.marks,0)/g.questions.length,
              questionType: blueprintRowQuestionType(g.questions[0]?.subQuestions[0]?.questionType),
            })),
            // extended fields
            patternId: currentPaper.blueprint?.patternId,
            patternLabel: currentPaper.blueprint?.patternId,
            university: currentPaper.blueprint?.university,
            maximumMarks: currentPaper.blueprint?.maximumMarks,
            duration: currentPaper.blueprint?.duration,
            totalUnits: currentPaper.blueprint?.totalUnits,
            instructions: currentPaper.metadata.instructions,
            questionGroups: currentPaper.blueprint?.questionGroups ?? [],
            totalQuestions: currentPaper.questionGroups.reduce((s,g)=>s+g.questions.length,0),
            choiceQuestions: currentPaper.questionGroups.filter(g=>g.type==="choice").length,
            locked: true,
            lockedPatternValue: currentPaper.blueprint?.patternId,
            lockedTotalMarks: currentPaper.metadata.maximumMarks,
          }
          const bpRes = await apiCreateBlueprint(blueprintPayload)
          const blueprintId = bpRes.blueprint._id

          // Prepare questions payload
          const questionsPayload = currentPaper.questionGroups.flatMap(g =>
            g.questions.flatMap(q =>
              q.subQuestions.map(sq => ({
                ...(sq.sourceQuestionId && /^[a-f\d]{24}$/i.test(sq.sourceQuestionId)
                  ? { questionId: sq.sourceQuestionId }
                  : {}),
                text: sq.text,
                marks: sq.marks,
                unit: g.unit,
                bloomLevel: sq.bloomLevel ?? "understand",
                courseOutcome: sq.co ?? "",
              }))
            )
          )

          const paperPayload = {
            set: currentPaper.set,
            subjectId: effectiveSubjectId,
            blueprintId,
            totalMarks: currentPaper.metadata.maximumMarks,
            questions: questionsPayload,
            questionGroups: currentPaper.questionGroups,
          }

          const paperRes = await apiCreateGeneratedPaper(paperPayload)
          if (!cancelled) {
            setPaperId(paperRes.paper._id)
            setPersistenceError(null)
          }
        } catch (err) {
          console.error("Failed to persist generated paper", err)
          if (!cancelled) {
            setPersistenceError(err instanceof Error ? err.message : "The generated paper could not be saved.")
          }
        }
      }
      persist()
      return () => { cancelled = true }
    }
  }, [status, editedPaper, paperId, effectiveSubjectId])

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

  async function handleSave(paper: GeneratedPaper, _id: string) {
    if (!paperId) return
    setDownloading("pdf") // reuse downloading state for saving indicator
    try {
      await apiUpdateGeneratedPaper(paperId, {
        totalMarks: paper.metadata.maximumMarks,
        questions: paper.questionGroups.flatMap(g =>
          g.questions.flatMap(q =>
            q.subQuestions.map(sq => ({
              questionId: q.label,
              text: sq.text,
              marks: sq.marks,
              unit: g.unit,
              bloomLevel: sq.bloomLevel ?? "understand",
              courseOutcome: sq.co ?? "",
            }))
          )
        ),
      })
      // Optionally show toast
    } catch (err) {
      console.error("Failed to save paper", err)
    } finally {
      setDownloading(null)
    }
  }

  async function handleAiQuestionsAccepted(questions: AiGeneratedQuestion[]) {
    if (questions.length === 0) return

    // Convert AI questions to our internal format and add to the question pool
    const newQuestions = questions.map(q => ({
      id: crypto.randomUUID(),
      text: q.questionText,
      modelAnswer: "",
      subject: effectiveSubjectId || "",
      subjectId: effectiveSubjectId || "",
      unit: q.unit,
      bloomLevel: q.bloomLevel.toLowerCase() as Question["bloomLevel"],
      difficulty: q.difficulty ?? "medium" as const,
      marks: q.marks,
      type: q.questionType.toLowerCase().replace(/\s+/g, "-") as Question["type"],
      status: "draft" as const,
      verificationStatus: "pending" as const,
      co: q.courseOutcome || "Unmapped",
      keywords: [],
      source: "AI Generated",
      sourcePage: undefined,
      questionNumber: undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageCount: 0,
      teacherNotes: "",
      usageHistory: [],
      recentEdits: [{ id: crypto.randomUUID(), action: "AI Generated", date: new Date().toISOString().slice(0, 10) }],
    }))

    setRealQuestions(prev => [...newQuestions, ...prev])
    // Also add to generation questions for immediate use
    generationQuestionsRef.current = [...newQuestions, ...generationQuestionsRef.current]
  }

  async function handleAiGeneratorOpenChange(open: boolean) {
    setAiGeneratorOpen(open)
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

      {persistenceError && (
        <motion.div
          role="alert"
          variants={item}
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 flex items-start gap-3 text-sm text-destructive"
        >
          <AlertCircle className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-medium">Generated paper was not saved</p>
            <p className="mt-1">{persistenceError}</p>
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
            <div className="rounded-2xl border border-border/60 bg-muted/30 px-5 py-3 text-[13px] text-muted-foreground flex items-center justify-between">
              <span>Using Question Bank · Target: {effectivePaperMarks} marks · Set {set}</span>
              {hasLockedBlueprint ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
                  <ShieldCheck className="size-3" aria-hidden="true" />
                  Locked Blueprint Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/10 px-2.5 py-1 text-[11px] font-medium text-warning">
                  <AlertCircle className="size-3" aria-hidden="true" />
                  Using System Blueprint
                </span>
              )}
            </div>
</motion.div>

            <motion.div variants={item}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-foreground">AI Question Generator</p>
                  <p className="text-sm text-muted-foreground">Fill gaps in your blueprint with AI-generated questions</p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setAiGeneratorOpen(true)}
                  disabled={!hasLockedBlueprint && !generationError}
                  className="gap-2"
                >
                  <Sparkles className="size-4" aria-hidden="true" />
                  <Brain className="size-4" aria-hidden="true" />
                  Fill Gap with AI
                </Button>
              </div>
            </motion.div>

            <motion.div variants={item}>
              <PaperSetSelector value={set} onChange={handleSetChange} status={status} onGenerate={startGenerate} hasLockedBlueprint={hasLockedBlueprint} />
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
            {!hasLockedBlueprint && (
              <p className="mt-2 text-warning text-xs">
                ⚠ No locked blueprint found. Create and lock a blueprint in the Blueprint page to ensure consistent paper structure.
              </p>
            )}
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
                onSave={handleSave}
                paperId={paperId ?? undefined}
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

            <div className={`grid gap-4 sm:grid-cols-2 ${activeWorkspace ? "lg:grid-cols-2" : "lg:grid-cols-4"}`}>
              {activeWorkspace ? (
                <div className="rounded-lg border border-border bg-muted/30 p-3 sm:col-span-2">
                  <p className="text-xs font-medium text-muted-foreground">Active workspace subject</p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {activeSubject?.name ?? activeWorkspace.subject ?? activeWorkspace.name}
                  </p>
                </div>
              ) : (
                <>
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
                      value={effectiveSubjectId}
                      onValueChange={handleSubjectChange}
                      disabled={!effectiveYear || !effectiveSemester}
                      options={availableSubjects.map((s) => ({ value: s.value, label: s.label }))}
                      placeholder="Select subject"
                    />
                  </div>
                </>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Paper Marks</label>
                <Select
                  value={effectivePaperMarks.toString()}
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
      <AIQuestionGenerator open={aiGeneratorOpen} onOpenChange={handleAiGeneratorOpenChange} onQuestionsAccepted={handleAiQuestionsAccepted} />
    </motion.div>
  )
}
