import { useState, useMemo } from "react"
import { Loader2, Sparkles, X, Check, AlertTriangle } from "lucide-react"

import { type AiGeneratedQuestion } from "@/lib/api"
import { getSubjectById } from "@/lib/academic-subjects"
import { getCOOptions } from "@/lib/question-bank"
import { loadBlueprint } from "@/lib/blueprint"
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

export function AIQuestionGenerator({ open, onOpenChange, onQuestionsAccepted }: AiQuestionGeneratorProps) {
  const { selectedSubjectId, paperMarks } = useWorkspace()

  const [step, setStep] = useState<"select-gap" | "generating" | "review">("select-gap")
  const [loading] = useState(false)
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
    syllabusContext: string
  } | null>(null)

  const subject = useMemo(() => getSubjectById(selectedSubjectId || ""), [selectedSubjectId])
  const units = subject?.units || []
  const coOptions = useMemo(() => getCOOptions(selectedSubjectId || ""), [selectedSubjectId])

  const blueprint = useMemo(() => loadBlueprint(), [selectedSubjectId, paperMarks])

  function handleClose() {
    setStep("select-gap")
    setGeneratedQuestions([])
    setAcceptedQuestions(new Set())
    setGenerationParams(null)
    setError(null)
    onOpenChange(false)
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

  const totalMarks = paperMarks || 70
  const hasBlueprint = blueprint && blueprint.locked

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
              
              {hasBlueprint ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="px-2 py-1 rounded bg-success/10 text-success font-medium">Locked Blueprint Active</span>
                    <span className="text-muted-foreground">Using your locked blueprint for gap analysis</span>
                  </div>
                  
                  <div className="rounded-lg border border-border/60 bg-card p-4">
                    <h4 className="font-medium text-foreground mb-3">Blueprint Structure</h4>
                    <div className="space-y-2">
                      {blueprint.questionGroups?.map((group, gi) => (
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
                    <span className="px-2 py-1 rounded bg-warning/10 text-warning font-medium">Using System Blueprint</span>
                    <span className="text-muted-foreground">Create and lock a blueprint for more accurate gap analysis</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    The AI will generate questions based on the system blueprint for {totalMarks} marks.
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
                    onValueChange={(v) => setGenerationParams(prev => prev ? { ...prev, unit: v } : null)}
                    options={units.map(u => ({ value: u, label: u }))}
                    placeholder="Select unit"
                    disabled={units.length === 0}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Bloom Level</label>
                  <Select
                    value={generationParams?.bloomLevel || ""}
                    onValueChange={(v) => setGenerationParams(prev => prev ? { ...prev, bloomLevel: v } : null)}
                    options={[
                      { value: "remember", label: "Remember" },
                      { value: "understand", label: "Understand" },
                      { value: "apply", label: "Apply" },
                      { value: "analyze", label: "Analyze" },
                      { value: "evaluate", label: "Evaluate" },
                      { value: "create", label: "Create" },
                    ]}
                    placeholder="Select Bloom level"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Question Type</label>
                  <Select
                    value={generationParams?.questionType || ""}
                    onValueChange={(v) => setGenerationParams(prev => prev ? { ...prev, questionType: v } : null)}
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
                    onValueChange={(v) => setGenerationParams(prev => prev ? { ...prev, marks: Number(v) } : null)}
                    options={[
                      { value: "2", label: "2 Marks" },
                      { value: "3", label: "3 Marks" },
                      { value: "4", label: "4 Marks" },
                      { value: "5", label: "5 Marks" },
                      { value: "7", label: "7 Marks" },
                      { value: "10", label: "10 Marks" },
                      { value: "15", label: "15 Marks" },
                    ]}
                    placeholder="Select marks"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium text-foreground">Course Outcome</label>
                  <Select
                    value={generationParams?.courseOutcome || ""}
                    onValueChange={(v) => setGenerationParams(prev => prev ? { ...prev, courseOutcome: v } : null)}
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
                    onValueChange={(v) => setGenerationParams(prev => prev ? { ...prev, count: Number(v) } : null)}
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
                  onChange={(e) => setGenerationParams(prev => prev ? { ...prev, syllabusContext: e.target.value } : null)}
                  rows={3}
                  placeholder="Paste relevant syllabus excerpt or topic description to guide question generation..."
                />
              </div>
            </div>

            {generationParams && (
              <Button 
                size="lg" 
                className="w-full gap-2" 
                onClick={() => setStep("generating")}
                disabled={loading}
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

