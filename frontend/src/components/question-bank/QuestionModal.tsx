import { useEffect, useMemo, useState } from "react"
import { Sparkles } from "lucide-react"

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
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial: Question | null
  onSave: (question: Question) => void
}) {
  const [draft, setDraft] = useState<DraftQuestion>(EMPTY_DRAFT)

  useEffect(() => {
    if (!open) return
    setDraft(initial ? draftFromQuestion(initial) : EMPTY_DRAFT)
  }, [open, initial])

  const unitOptions = useMemo(
    () => getUnitsForSubject(draft.subject).map((unit) => ({ value: unit, label: unit })),
    [draft.subject],
  )

  const coOptions = useMemo(
    () => getCOOptions(draft.subject),
    [draft.subject],
  )

  const isValid = draft.text.trim().length > 0 && draft.subject.length > 0

  function update(key: keyof DraftQuestion, next: string) {
    setDraft((current) => ({ ...current, [key]: next }))
  }

  function handleSave() {
    if (!isValid) return
    const date = today()

    const question: Question = initial
      ? {
          ...initial,
          text: draft.text.trim(),
          modelAnswer: draft.modelAnswer.trim(),
          subject: draft.subject,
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

    onSave(question)
    onOpenChange(false)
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
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={!isValid} data-testid="question-save-btn">
            <Sparkles className="size-4" aria-hidden="true" />
            {initial ? "Save Changes" : "Add Question"}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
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
              options={SUBJECT_OPTIONS}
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
            <Select
              id="qb-bloom"
              testId="question-bloom-select"
              value={draft.bloomLevel}
              onValueChange={(next) => update("bloomLevel", next)}
              options={BLOOM_LEVEL_OPTIONS}
              placeholder="Select level"
            />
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
            <Select
              id="qb-co"
              value={draft.co}
              onValueChange={(next) => update("co", next)}
              options={coOptions.length > 0 ? coOptions : [{ value: draft.co, label: draft.co || "Select CO" }]}
              placeholder={draft.subject ? "Select CO" : "Select subject first"}
              disabled={!draft.subject}
            />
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
