import { useEffect, useMemo, useState } from "react"
import { Sparkles, Brain, Target, Loader2, Check, AlertTriangle, X } from "lucide-react"

import {
  BLOOM_LEVEL_OPTIONS,
  DIFFICULTY_OPTIONS,
  QUESTION_TYPE_OPTIONS,
  SUBJECT_OPTIONS,
  getCOOptions,
  getUnitsForSubject,
  type BloomLevel,
  type Difficulty,
  type Question,
  type QuestionType,
} from "@/lib/question-bank"
import { apiClassifyBloom, apiMapCourseOutcome, type AiBloomSuggestion, type AiCoSuggestion } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { FormField } from "@/components/workspace/create-workspace/FormField"

interface DraftQuestion {
  text: string
  modelAnswer: string
  subject: string
  unit: string
  bloomLevel: string
  difficulty: string
  marks: string
  type: string
  co: string
  keywords: string
  source: string
  sourcePage: string
  questionNumber: string
}

const EMPTY_DRAFT: DraftQuestion = {
  text: "",
  modelAnswer: "",
  subject: "",
  unit: "",
  bloomLevel: "understand",
  difficulty: "medium",
  marks: "2",
  type: "short-answer",
  co: "",
  keywords: "",
  source: "",
  sourcePage: "",
  questionNumber: "",
}

function draftFromQuestion(question: Question): DraftQuestion {
  return {
    text: question.text,
    modelAnswer: question.modelAnswer,
    subject: question.subject,
    unit: question.unit,
    bloomLevel: question.bloomLevel,
    difficulty: question.difficulty,
    marks: String(question.marks),
    type: question.type,
    co: question.co,
    keywords: question.keywords.join(", "),
    source: question.source,
    sourcePage: question.sourcePage ? String(question.sourcePage) : "",
    questionNumber: question.questionNumber ?? "",
  }
}

function parseKeywords(value: string) {
  return Array.from(
    new Set(
      value
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean),
    ),
  )
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

export function QuestionModal({
  open,
  onOpenChange,
  initial,
  onSave,
  defaultSubjectId = "",
  subjectOptions = SUBJECT_OPTIONS,
  subjectUnits,
  subjectCourseOutcomes,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial: Question | null
  onSave: (question: Question) => Promise<Question>
  defaultSubjectId?: string
  subjectOptions?: { value: string; label: string }[]
  subjectUnits?: string[]
  subjectCourseOutcomes?: { value: string; label: string }[]
}) {
  const [draft, setDraft] = useState<DraftQuestion>(EMPTY_DRAFT)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // AI suggestion states
  const [bloomSuggestion, setBloomSuggestion] = useState<AiBloomSuggestion | null>(null)
  const [coSuggestion, setCoSuggestion] = useState<AiCoSuggestion | null>(null)
  const [isLoadingBloom, setIsLoadingBloom] = useState(false)
  const [isLoadingCO, setIsLoadingCO] = useState(false)
  const [bloomError, setBloomError] = useState<string | null>(null)
  const [coError, setCoError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setDraft(initial ? draftFromQuestion(initial) : { ...EMPTY_DRAFT, subject: defaultSubjectId })
    setSaving(false)
    setSaveError(null)
    // Clear suggestions when opening/closing modal
    setBloomSuggestion(null)
    setCoSuggestion(null)
    setBloomError(null)
    setCoError(null)
  }, [open, initial, defaultSubjectId])

  const unitOptions = useMemo(
    () =>
      (draft.subject === defaultSubjectId && subjectUnits
        ? subjectUnits
        : getUnitsForSubject(draft.subject)
      ).map((unit) => ({ value: unit, label: unit })),
    [defaultSubjectId, draft.subject, subjectUnits],
  )

  const coOptions = useMemo(
    () =>
      draft.subject === defaultSubjectId && subjectCourseOutcomes
        ? subjectCourseOutcomes
        : getCOOptions(draft.subject),
    [defaultSubjectId, draft.subject, subjectCourseOutcomes],
  )

  const marks = Number(draft.marks)
  const isValid =
    draft.text.trim().length > 0 &&
    draft.subject.length > 0 &&
    Number.isInteger(marks) &&
    marks > 0

  function update(key: keyof DraftQuestion, next: string) {
    setDraft((current) => ({ ...current, [key]: next }))
  }

  async function handleSave() {
    if (!isValid || saving) return
    const date = today()

    const question: Question = initial
      ? {
          ...initial,
          text: draft.text.trim(),
          modelAnswer: draft.modelAnswer.trim(),
          subject: draft.subject,
          subjectId: draft.subject,
          unit: draft.unit,
          bloomLevel: draft.bloomLevel as BloomLevel,
          difficulty: draft.difficulty as Difficulty,
          marks: Number(draft.marks) || 0,
          type: draft.type as QuestionType,
          co: draft.co.trim(),
          keywords: parseKeywords(draft.keywords),
          source: draft.source.trim(),
          sourcePage: draft.sourcePage ? Number(draft.sourcePage) : undefined,
          questionNumber: draft.questionNumber.trim() || undefined,
          updatedAt: date,
          recentEdits: [
            { id: crypto.randomUUID(), action: "Question updated", date },
            ...initial.recentEdits,
          ].slice(0, 5),
        }
      : {
          id: crypto.randomUUID(),
          text: draft.text.trim(),
          modelAnswer: draft.modelAnswer.trim(),
          subject: draft.subject,
          subjectId: draft.subject,
          unit: draft.unit,
          bloomLevel: draft.bloomLevel as BloomLevel,
          difficulty: draft.difficulty as Difficulty,
          marks: Number(draft.marks) || 0,
          type: draft.type as QuestionType,
          status: "draft",
          verificationStatus: "pending",
          co: draft.co.trim(),
          keywords: parseKeywords(draft.keywords),
          source: draft.source.trim(),
          sourcePage: draft.sourcePage ? Number(draft.sourcePage) : undefined,
          questionNumber: draft.questionNumber.trim() || undefined,
          createdAt: date,
          updatedAt: date,
          usageCount: 0,
          teacherNotes: "",
          usageHistory: [],
          recentEdits: [{ id: crypto.randomUUID(), action: "Question created", date }],
        }

    setSaving(true)
    setSaveError(null)
    try {
      await onSave(question)
      onOpenChange(false)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Failed to save question")
    } finally {
      setSaving(false)
    }
  }

  async function handleSuggestBloom() {
    if (!draft.text.trim() || !draft.subject || isLoadingBloom) return

    setIsLoadingBloom(true)
    setBloomError(null)
    setBloomSuggestion(null)

    try {
      const result = await apiClassifyBloom(draft.text.trim(), draft.subject, draft.unit || undefined)
      setBloomSuggestion(result)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to get Bloom suggestion"
      setBloomError(message)
    } finally {
      setIsLoadingBloom(false)
    }
  }

  function acceptBloomSuggestion() {
    if (bloomSuggestion) {
      update("bloomLevel", bloomSuggestion.bloomLevel)
      setBloomSuggestion(null)
      setBloomError(null)
    }
  }

  function dismissBloomSuggestion() {
    setBloomSuggestion(null)
    setBloomError(null)
  }

  async function handleSuggestCO() {
    if (!draft.text.trim() || !draft.subject || isLoadingCO) return

    const coOptions = getCOOptions(draft.subject)
    if (coOptions.length === 0) {
      setCoError("No course outcomes available for this subject")
      return
    }

    // Convert from { value, label } to { code, description } format for API
    const apiCoOptions = coOptions.map((opt) => ({
      code: opt.value,
      description: opt.label.replace(/^[A-Z]+:\s*/, ""), // Remove "CO1: " prefix from label
    }))

    setIsLoadingCO(true)
    setCoError(null)
    setCoSuggestion(null)

    try {
      const result = await apiMapCourseOutcome(draft.text.trim(), draft.subject, apiCoOptions)
      setCoSuggestion(result)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to get CO suggestion"
      setCoError(message)
    } finally {
      setIsLoadingCO(false)
    }
  }

  function acceptCoSuggestion() {
    if (coSuggestion && coSuggestion.coCode !== "NONE") {
      update("co", coSuggestion.coCode)
      setCoSuggestion(null)
      setCoError(null)
    }
  }

  function dismissCoSuggestion() {
    setCoSuggestion(null)
    setCoError(null)
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit Question" : "Add Question"}
      description={
        initial
          ? "Update the details below. Changes are saved to this question."
          : "Create a new question for your repository."
      }
      panelClassName="max-w-2xl"
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={!isValid || saving} data-testid="question-save-btn">
            {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
            {saving ? "Saving…" : initial ? "Save Changes" : "Add Question"}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {saveError ? (
          <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/[0.06] px-3 py-2.5 text-[13px] text-destructive">
            {saveError}
          </div>
        ) : null}

        <FormField label="Question" required htmlFor="qb-question">
          <Textarea
            id="qb-question"
            data-testid="question-text"
            rows={3}
            value={draft.text}
            placeholder="Type the question exactly as it should appear in a paper…"
            onChange={(event) => update("text", event.target.value)}
          />
        </FormField>

        <FormField label="Model Answer" htmlFor="qb-model-answer" hint="Used as reference for auto-marking and review.">
          <Textarea
            id="qb-model-answer"
            rows={4}
            value={draft.modelAnswer}
            placeholder="Add the ideal answer or marking points…"
            onChange={(event) => update("modelAnswer", event.target.value)}
          />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Subject" required htmlFor="qb-subject">
            <Select
              id="qb-subject"
              testId="question-subject-select"
              value={draft.subject}
              onValueChange={(next) => update("subject", next)}
              options={subjectOptions}
              placeholder="Select subject"
            />
          </FormField>

          <FormField label="Unit" htmlFor="qb-unit">
            <Select
              id="qb-unit"
              value={draft.unit}
              onValueChange={(next) => update("unit", next)}
              options={unitOptions}
              placeholder="Select unit"
              disabled={!draft.subject}
            />
          </FormField>

          <FormField label="Bloom Level" htmlFor="qb-bloom">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Select
                  id="qb-bloom"
                  testId="question-bloom-select"
                  value={draft.bloomLevel}
                  onValueChange={(next) => update("bloomLevel", next)}
                  options={BLOOM_LEVEL_OPTIONS}
                  placeholder="Select level"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSuggestBloom}
                  disabled={!draft.text.trim() || !draft.subject || isLoadingBloom}
                  className="gap-1.5"
                >
                  <Brain className="size-3.5" aria-hidden="true" />
                  {isLoadingBloom ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      Suggesting…
                    </>
                  ) : (
                    "Suggest Bloom"
                  )}
                </Button>
              </div>

              {bloomError && (
                <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/5 px-2 py-1 rounded">
                  <AlertTriangle className="size-3" aria-hidden="true" />
                  <span>{bloomError}</span>
                </div>
              )}

              {bloomSuggestion && (
                <div className="flex items-center gap-2 text-xs bg-primary/5 px-2 py-1.5 rounded border border-primary/10">
                  <div className="flex items-center gap-1.5 text-primary">
                    <Check className="size-3" aria-hidden="true" />
                    <span className="font-medium">
                      Suggested: {bloomSuggestion.bloomLevel.charAt(0).toUpperCase() + bloomSuggestion.bloomLevel.slice(1)}
                    </span>
                    <span className="text-muted-foreground">({bloomSuggestion.confidence}% confidence)</span>
                  </div>
                  <span className="text-muted-foreground hidden sm:inline">— {bloomSuggestion.rationale}</span>
                  <div className="flex items-center gap-1 ml-auto">
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={acceptBloomSuggestion}
                      className="gap-1"
                    >
                      <Check className="size-3" aria-hidden="true" />
                      Accept
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={dismissBloomSuggestion}
                    >
                      <X className="size-3" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </FormField>

          <FormField label="Difficulty" htmlFor="qb-difficulty">
            <Select
              id="qb-difficulty"
              testId="question-difficulty-select"
              value={draft.difficulty}
              onValueChange={(next) => update("difficulty", next)}
              options={DIFFICULTY_OPTIONS}
              placeholder="Select difficulty"
            />
          </FormField>

          <FormField label="Marks" htmlFor="qb-marks">
            <Input
              id="qb-marks"
              data-testid="question-marks"
              value={draft.marks}
              inputMode="numeric"
              pattern="[0-9]*"
              onChange={(event) => update("marks", event.target.value.replace(/\D/g, ""))}
            />
          </FormField>

          <FormField label="Question Type" htmlFor="qb-type">
            <Select
              id="qb-type"
              testId="question-type-select"
              value={draft.type}
              onValueChange={(next) => update("type", next)}
              options={QUESTION_TYPE_OPTIONS}
              placeholder="Select type"
            />
          </FormField>

          <FormField label="CO Mapping" htmlFor="qb-co" hint="Select from subject's course outcomes.">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Select
                  id="qb-co"
                  value={draft.co}
                  onValueChange={(next) => update("co", next)}
                  options={coOptions.length > 0 ? coOptions : [{ value: draft.co, label: draft.co || "Select CO" }]}
                  placeholder={draft.subject ? "Select CO" : "Select subject first"}
                  disabled={!draft.subject}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSuggestCO}
                  disabled={!draft.text.trim() || !draft.subject || isLoadingCO || coOptions.length === 0}
                  className="gap-1.5"
                >
                  <Target className="size-3.5" aria-hidden="true" />
                  {isLoadingCO ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      Suggesting…
                    </>
                  ) : (
                    "Suggest CO"
                  )}
                </Button>
              </div>

              {coError && (
                <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/5 px-2 py-1 rounded">
                  <AlertTriangle className="size-3" aria-hidden="true" />
                  <span>{coError}</span>
                </div>
              )}

              {coSuggestion && (
                <div className="flex items-center gap-2 text-xs bg-primary/5 px-2 py-1.5 rounded border border-primary/10">
                  <div className="flex items-center gap-1.5 text-primary">
                    <Check className="size-3" aria-hidden="true" />
                    <span className="font-medium">
                      Suggested: {coSuggestion.coCode}
                    </span>
                    <span className="text-muted-foreground">({coSuggestion.confidence}% confidence)</span>
                  </div>
                  <span className="text-muted-foreground hidden sm:inline">— {coSuggestion.rationale}</span>
                  <div className="flex items-center gap-1 ml-auto">
                    {coSuggestion.coCode !== "NONE" && (
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={acceptCoSuggestion}
                        className="gap-1"
                      >
                        <Check className="size-3" aria-hidden="true" />
                        Accept
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={dismissCoSuggestion}
                    >
                      <X className="size-3" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </FormField>

          <FormField label="Source" htmlFor="qb-source" hint="Optional — where this question came from.">
            <Input
              id="qb-source"
              value={draft.source}
              placeholder="e.g. RTMNU Winter 2023"
              autoComplete="off"
              onChange={(event) => update("source", event.target.value)}
            />
          </FormField>

          <FormField label="Question Number" htmlFor="qb-question-number" hint="Question number in the source paper.">
            <Input
              id="qb-question-number"
              value={draft.questionNumber}
              placeholder="e.g. 1(a)"
              autoComplete="off"
              onChange={(event) => update("questionNumber", event.target.value)}
            />
          </FormField>

          <FormField label="Source Page" htmlFor="qb-source-page" hint="Page number in the source PDF.">
            <Input
              id="qb-source-page"
              value={draft.sourcePage}
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="e.g. 3"
              onChange={(event) => update("sourcePage", event.target.value.replace(/\D/g, ""))}
            />
          </FormField>
        </div>

        <FormField label="Keywords" htmlFor="qb-keywords" hint="Separate keywords with commas.">
          <Input
            id="qb-keywords"
            value={draft.keywords}
            placeholder="e.g. stack, LIFO, recursion"
            autoComplete="off"
            onChange={(event) => update("keywords", event.target.value)}
          />
        </FormField>
      </div>
    </Modal>
  )
}
