import { useState, useMemo, useEffect } from "react"
import { Loader2, Sparkles, X, Check, AlertTriangle } from "lucide-react"

import {
  apiGenerateQuestions,
  apiGetBlueprints,
  ApiError,
  type AiGeneratedQuestion,
  type ApiBlueprint,
} from "@/lib/api"
import { getSubjectById } from "@/lib/academic-subjects"
import { getCOOptions } from "@/lib/question-bank"
import { useWorkspace } from "@/contexts/WorkspaceContext"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Modal } from "@/components/ui/modal"
import { Card } from "@/components/ui/card"

interface AiQuestionGeneratorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onQuestionsAccepted: (questions: AiGeneratedQuestion[]) => void
}

const BLOOM_LEVELS = ["remember", "understand", "apply", "analyze", "evaluate", "create"]

export function AIQuestionGenerator({ open, onOpenChange, onQuestionsAccepted }: AiQuestionGeneratorProps) {
  const { selectedSubjectId, activeSubject, activeWorkspace } = useWorkspace()

  const [step, setStep] = useState<"select-gap" | "generating" | "review">("select-gap")
  const [loading, setLoading] = useState(false)
  const [loadingBlueprint, setLoadingBlueprint] = useState(false)
  const [blueprint, setBlueprint] = useState<ApiBlueprint | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [generatedQuestions, setGeneratedQuestions] = useState<AiGeneratedQuestion[]>([])
  const [acceptedQuestions, setAcceptedQuestions] = useState<Set<number>>(new Set())
  const [generationParams, setGenerationParams] = useState<{
    unit: string
    bloomLevel: string
    courseOutcome: string
    questionType: string
    marks: number
    count: number
    difficulty: "easy" | "medium" | "hard"
    syllabusContext: string
  } | null>(null)

  const subject = useMemo(
    () => activeSubject ?? getSubjectById(selectedSubjectId || ""),
    [activeSubject, selectedSubjectId],
  )
  const units = subject?.units || []
  const blueprintUnits = [...new Set(
    (blueprint?.questionGroups ?? [])
      .map((group) => group.unit)
      .filter((unit) => units.includes(unit)),
  )]
  const generationUnits = blueprint?.questionGroups?.length ? blueprintUnits : units
  const coOptions = useMemo(() => {
    if (activeWorkspace) return []
    if (!activeSubject) return getCOOptions(selectedSubjectId || "")
    const outcomes = activeSubject.courseOutcomes ?? activeSubject.syllabus?.courseOutcomes ?? []
    return outcomes.map((co) => ({ value: co.code, label: `${co.code}: ${co.description.slice(0, 60)}…` }))
  }, [activeSubject, activeWorkspace, selectedSubjectId])
  const hasBlueprint = Boolean(
    blueprint?.locked
    && blueprint.isValid
    && blueprint.subjectId === selectedSubjectId
    && blueprint.totalMarks === blueprint.lockedTotalMarks,
  )
  const availableMarks = useMemo(() => {
    const sectionMarks = blueprint?.sections?.map((section) => section.marksPerQuestion) ?? []
    const groupMarks = blueprint?.questionGroups?.flatMap((group) =>
      group.questions.map((question) => question.marks),
    ) ?? []
    const marks = [...new Set([...sectionMarks, ...groupMarks].filter((value) => Number.isInteger(value) && value > 0))]
    return marks.length > 0 ? marks : [2, 3, 4, 5, 7, 10, 15]
  }, [blueprint])
  const bloomLevels = blueprint?.bloomDistributionEnabled
    ? (blueprint.bloomDistribution ?? [])
      .filter((allocation) => allocation.marks > 0)
      .map((allocation) => allocation.bloomLevel)
    : BLOOM_LEVELS
  const firstSection = blueprint?.sections?.[0]
  const firstQuestion = blueprint?.questionGroups?.[0]?.questions?.[0]
  const defaultQuestionType = firstSection?.questionType === "mcq"
    ? "MCQ"
    : firstSection?.questionType === "long-answer"
      ? "Long Answer"
      : firstSection?.questionType === "case-study"
        ? "Case Study"
        : firstSection?.questionType === "descriptive"
          ? "Descriptive"
          : "Short Answer"
  const defaultMarks = firstSection?.marksPerQuestion ?? firstQuestion?.marks ?? availableMarks[0]
  const defaultUnit = generationUnits[0] ?? ""
  const defaultBloomLevel = bloomLevels.includes("understand") ? "understand" : bloomLevels[0] ?? "understand"
  const workspaceDifficulty = activeWorkspace?.difficulty
  const defaultDifficulty = workspaceDifficulty === "easy" || workspaceDifficulty === "hard"
    ? workspaceDifficulty
    : "medium"

  useEffect(() => {
    if (!open || !selectedSubjectId) {
      setBlueprint(null)
      setLoadingBlueprint(false)
      return
    }

    let active = true
    setLoadingBlueprint(true)
    apiGetBlueprints({ subjectId: selectedSubjectId, limit: 100 })
      .then(({ blueprints }) => {
        if (!active) return
        const saved = blueprints
          .filter((entry) =>
            entry.subjectId === selectedSubjectId
            && entry.locked
            && entry.isValid
            && entry.totalMarks === entry.lockedTotalMarks,
          )
          .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))[0] ?? null
        setBlueprint(saved)
      })
      .catch((err) => {
        if (!active) return
        setBlueprint(null)
        setError(err instanceof Error ? err.message : "Failed to load the saved blueprint.")
      })
      .finally(() => {
        if (active) setLoadingBlueprint(false)
      })

    return () => { active = false }
  }, [open, selectedSubjectId])

  useEffect(() => {
    if (!open) return
    setGenerationParams({
      unit: defaultUnit,
      bloomLevel: defaultBloomLevel,
      courseOutcome: "Unmapped",
      questionType: defaultQuestionType,
      marks: defaultMarks,
      count: 1,
      difficulty: defaultDifficulty,
      syllabusContext: "",
    })
    setStep("select-gap")
    setError(null)
  }, [open, selectedSubjectId, blueprint, defaultQuestionType, defaultMarks, defaultDifficulty, defaultUnit, defaultBloomLevel])

  function handleClose() {
    setStep("select-gap")
    setGeneratedQuestions([])
    setAcceptedQuestions(new Set())
    setGenerationParams(null)
    setError(null)
    onOpenChange(false)
  }

  function updateGenerationParams(patch: Partial<NonNullable<typeof generationParams>>) {
    setGenerationParams((current) => current ? { ...current, ...patch } : current)
  }

  async function handleGenerate() {
    if (!generationParams || !selectedSubjectId || !hasBlueprint || !blueprint) {
      setError("Select a subject, complete the generation parameters, and lock a valid saved blueprint.")
      return
    }
    if (!hasBlueprint) {
      setError("Create and lock a valid blueprint for this subject before generating questions.")
      return
    }
    if (!blueprint?._id) {
      setError("The saved blueprint could not be identified. Reload the blueprint and try again.")
      return
    }
    if (!generationParams.unit) {
      setError("The selected subject has no configured units.")
      return
    }

    setLoading(true)
    setError(null)
    setStep("generating")
    try {
      const outcomes = activeWorkspace
        ? []
        : subject?.courseOutcomes ?? subject?.syllabus?.courseOutcomes ?? []
      const response = await apiGenerateQuestions({
        subjectId: selectedSubjectId,
        blueprintId: blueprint._id,
        unit: generationParams.unit,
        questionType: generationParams.questionType,
        marks: generationParams.marks,
        bloomLevel: generationParams.bloomLevel,
        difficulty: generationParams.difficulty,
        courseOutcome: generationParams.courseOutcome,
        count: generationParams.count,
        syllabusContext: generationParams.syllabusContext,
        coOptions: outcomes.map((co) => ({ code: co.code, description: co.description })),
      })
      if (response.questions.length !== generationParams.count) {
        throw new Error("The AI provider returned an unexpected number of questions.")
      }
      setGeneratedQuestions(response.questions)
      setAcceptedQuestions(new Set())
      setStep("review")
    } catch (err) {
      setError(err instanceof ApiError || err instanceof Error
        ? err.message
        : "Question generation failed. Please try again.")
      setStep("select-gap")
    } finally {
      setLoading(false)
    }
  }

  function toggleAccept(index: number) {
    setAcceptedQuestions(prev => {
      const next = new Set(prev)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }
      return next
    })
  }

  function handleAcceptSelected() {
    const accepted = generatedQuestions.filter((_, i) => acceptedQuestions.has(i))
    if (accepted.length > 0) {
      onQuestionsAccepted(accepted)
    }
    handleClose()
  }

  function getBloomLabel(level: string) {
    const labels: Record<string, string> = {
      remember: "Remember",
      understand: "Understand",
      apply: "Apply",
      analyze: "Analyze",
      evaluate: "Evaluate",
      create: "Create",
    }
    return labels[level] || level
  }

  if (!open) return null

  return (
    <Modal
      open={open}
      onOpenChange={handleClose}
      title="Generate Questions with AI"
      description="Fill gaps in your blueprint by generating questions with AI"
      panelClassName="max-w-4xl"
    >
      <div className="space-y-6">
        {step === "select-gap" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
              <h3 className="font-semibold text-foreground mb-4">Identify Gaps in Blueprint</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Review the blueprint requirements and select which gap to fill with AI-generated questions.
              </p>

              {loadingBlueprint ? (
                <p className="text-sm text-muted-foreground">Loading saved blueprint…</p>
              ) : hasBlueprint ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="px-2 py-1 rounded bg-success/10 text-success font-medium">Locked Blueprint Active</span>
                    <span className="text-muted-foreground">Using your locked blueprint for gap analysis</span>
                  </div>

                  <div className="rounded-lg border border-border/60 bg-card p-4">
                    <h4 className="font-medium text-foreground mb-3">Blueprint Structure</h4>
                    <div className="space-y-2">
                      {blueprint?.questionGroups?.map((group, gi) => (
                        <div key={gi} className="rounded border border-border/60 bg-muted/30 p-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium text-foreground">Group {group.number}: {group.unit}</span>
                            <span className="text-muted-foreground">{group.type === "choice" ? "OR Choice" : "Compulsory"}</span>
                          </div>
                          <div className="mt-2 space-y-1">
                            {group.questions.map((question, qi) => (
                              <div key={qi} className="text-xs text-muted-foreground">
                                {question.label} ({question.marks} marks) - {question.subQuestions.length} parts
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="px-2 py-1 rounded bg-warning/10 text-warning font-medium">Blueprint Required</span>
                    <span className="text-muted-foreground">Create and lock a valid blueprint for this subject before generating</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Seed and example blueprints are not used for AI generation.
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
              <h3 className="font-semibold text-foreground mb-4">Select Gap to Fill</h3>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Unit</label>
                  <Select
                    value={generationParams?.unit || ""}
                    onValueChange={(v) => updateGenerationParams({ unit: v })}
                    options={generationUnits.map((unit) => ({ value: unit, label: unit }))}
                    placeholder="Select unit"
                    disabled={generationUnits.length === 0}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Bloom Level</label>
                  <Select
                    value={generationParams?.bloomLevel || ""}
                    onValueChange={(v) => updateGenerationParams({ bloomLevel: v })}
                    options={bloomLevels.map((level) => ({ value: level, label: getBloomLabel(level) }))}
                    placeholder="Select Bloom level"
                  />
                </div>
                {blueprint?.questionGroups?.length && generationUnits.length === 0 && (
                  <p className="mt-3 text-sm text-destructive">
                    The locked blueprint units do not match the selected subject&apos;s configured units.
                  </p>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Question Type</label>
                  <Select
                    value={generationParams?.questionType || ""}
                    onValueChange={(v) => updateGenerationParams({ questionType: v })}
                    options={[
                      { value: "Short Answer", label: "Short Answer" },
                      { value: "Long Answer", label: "Long Answer" },
                      { value: "MCQ", label: "MCQ" },
                      { value: "Problem Solving", label: "Problem Solving" },
                      { value: "Case Study", label: "Case Study" },
                      { value: "Descriptive", label: "Descriptive" },
                    ]}
                    placeholder="Select type"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Marks</label>
                  <Select
                    value={generationParams?.marks?.toString() || ""}
                    onValueChange={(v) => updateGenerationParams({ marks: Number(v) })}
                    options={availableMarks.map((value) => ({ value: String(value), label: `${value} Marks` }))}
                    placeholder="Select marks"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Difficulty</label>
                  <Select
                    value={generationParams?.difficulty || ""}
                    onValueChange={(v) => updateGenerationParams({ difficulty: v as "easy" | "medium" | "hard" })}
                    options={[
                      { value: "easy", label: "Easy" },
                      { value: "medium", label: "Medium" },
                      { value: "hard", label: "Hard" },
                    ]}
                    placeholder="Select difficulty"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium text-foreground">Course Outcome</label>
                  <Select
                    value={generationParams?.courseOutcome || ""}
                    onValueChange={(v) => updateGenerationParams({ courseOutcome: v })}
                    options={[
                      { value: "Unmapped", label: "Unmapped" },
                      ...coOptions.map(co => ({ value: co.value, label: co.label }))
                    ]}
                    placeholder="Select CO (optional)"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Number of Questions</label>
                  <Select
                    value={generationParams?.count?.toString() || ""}
                    onValueChange={(v) => updateGenerationParams({ count: Number(v) })}
                    options={[
                      { value: "1", label: "1 Question" },
                      { value: "2", label: "2 Questions" },
                      { value: "3", label: "3 Questions" },
                    ]}
                    placeholder="Select count"
                  />
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <label className="text-sm font-medium text-foreground">Syllabus Context (Optional)</label>
                <Textarea
                  value={generationParams?.syllabusContext || ""}
                  onChange={(e) => updateGenerationParams({ syllabusContext: e.target.value })}
                  rows={3}
                  placeholder="Paste relevant syllabus excerpt or topic description to guide question generation..."
                />
              </div>
            </div>

            {generationParams && (
              <Button
                size="lg"
                className="w-full gap-2"
                onClick={handleGenerate}
                disabled={loading || loadingBlueprint || !hasBlueprint || !selectedSubjectId || !generationParams.unit}
              >
                <Sparkles className="size-4" aria-hidden="true" />
                Generate {generationParams?.count || 1} Question{generationParams?.count > 1 ? "s" : ""}
              </Button>
            )}
          </div>
        )}

        {step === "generating" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-border/60 bg-muted/30 p-6 text-center">
              <Loader2 className="size-12 animate-spin text-primary mx-auto mb-4" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Generating Questions...</h3>
              <p className="text-sm text-muted-foreground">
                AI is generating {generationParams?.count || 1} question{(generationParams?.count || 1) > 1 ? "s" : ""} for {generationParams?.unit} ({getBloomLabel(generationParams?.bloomLevel || "")})
              </p>
            </div>
            <div className="rounded-xl border border-border/60 bg-muted/30 p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Generation Parameters:</p>
              <dl className="space-y-1">
                <div className="flex justify-between gap-4">
                  <dt>Unit:</dt>
                  <dd className="font-mono">{generationParams?.unit}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Bloom Level:</dt>
                  <dd>{getBloomLabel(generationParams?.bloomLevel || "")}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Question Type:</dt>
                  <dd>{generationParams?.questionType}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Marks:</dt>
                  <dd>{generationParams?.marks}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Count:</dt>
                  <dd>{generationParams?.count}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Course Outcome:</dt>
                  <dd>{generationParams?.courseOutcome || "Unmapped"}</dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {step === "review" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Review Generated Questions</h3>
                <p className="text-sm text-muted-foreground">
                  {generatedQuestions.length} question{generatedQuestions.length > 1 ? "s" : ""} generated. Select which ones to accept.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {acceptedQuestions.size} of {generatedQuestions.length} selected
                </span>
                <Button
                  variant="outline"
                  onClick={() => setStep("select-gap")}
                  disabled={loading}
                >
                  <X className="size-4" aria-hidden="true" />
                  Back
                </Button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 flex items-start gap-3 text-sm text-destructive">
                <AlertTriangle className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>{error}</div>
              </div>
            )}

<div className="space-y-4">
              {generatedQuestions.map((question, index) => {
                const isAccepted = acceptedQuestions.has(index)
                return (
                  <Card key={index} className="overflow-hidden">
                    <div className="p-4 cursor-pointer" onClick={() => toggleAccept(index)}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">
                              Q{index + 1}
                            </span>
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-warning/10 text-warning">
                              {getBloomLabel(question.bloomLevel)}
                            </span>
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-muted/50 text-muted-foreground">
                              {question.questionType}
                            </span>
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">
                              {question.marks} marks
                            </span>
                            {question.courseOutcome !== "Unmapped" && (
                              <span className="px-2 py-0.5 rounded text-xs font-medium bg-success/10 text-success">
                                {question.courseOutcome}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-foreground line-clamp-2">{question.questionText}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            acceptedQuestions.has(index)
                              ? "bg-success/10 text-success"
                              : "bg-muted/50 text-muted-foreground"
                          }`}>
                            {acceptedQuestions.has(index) ? "Accepted" : "Pending"}
                          </span>
                        </div>
                      </div>

                    {isAccepted && (
                      <div className="space-y-4">
                        {question.subQuestions.length > 0 ? (
                          <div>
                            <h4 className="font-medium text-sm text-foreground mb-2">Sub-questions:</h4>
                            <div className="space-y-2">
                              {question.subQuestions.map((sq, si) => (
                                <div key={si} className="rounded border border-border/60 bg-card p-3">
                                  <div className="flex items-start gap-2">
                                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary shrink-0">
                                      {sq.label}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm text-foreground">{sq.text}</p>
                                      <p className="text-xs text-muted-foreground mt-1">{sq.marks} marks</p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No sub-questions defined for this question.</p>
                        )}

                        <div className="rounded border border-border/60 bg-card p-3">
                          <h4 className="font-medium text-xs text-muted-foreground mb-1">AI Rationale:</h4>
                          <p className="text-sm text-foreground">{question.rationale || "No rationale provided."}</p>
                        </div>

<div className="flex items-center justify-end gap-2 pt-2">
                          <Button
                            variant={isAccepted ? "default" : "outline"}
                            size="sm"
                            onClick={() => toggleAccept(index)}
                            className="gap-1"
                          >
                            <Check className="size-3.5" aria-hidden="true" />
                            {isAccepted ? "Accepted" : "Accept"}
                          </Button>
                        </div>
                      </div>
                    )}
                    </div>
                  </Card>
                )
              })}
            </div>

            {acceptedQuestions.size > 0 && (
              <div className="flex justify-end gap-2 pt-4 border-t border-border/60">
                <Button variant="outline" onClick={() => setStep("select-gap")} disabled={loading}>
                  <X className="size-4" aria-hidden="true" />
                  Back to Gap Selection
                </Button>
                <Button
                  onClick={handleAcceptSelected}
                  disabled={loading}
                  className="gap-2"
                >
                  <Check className="size-4" aria-hidden="true" />
                  Accept {acceptedQuestions.size} Question{acceptedQuestions.size > 1 ? "s" : ""}
                </Button>
              </div>
            )}
          </div>
        )}

        {error && step !== "generating" && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 flex items-start gap-3 text-sm text-destructive">
            <AlertTriangle className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>{error}</div>
          </div>
        )}
      </div>
    </Modal>
  )
}
