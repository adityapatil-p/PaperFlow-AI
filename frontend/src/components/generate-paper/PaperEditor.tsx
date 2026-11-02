import { useCallback, useMemo, useRef, useState } from "react"
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  FileDown,
  FileText,
  ImagePlus,
  Plus,
  RefreshCw,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import type { GeneratedPaper, PaperQuestion, PaperQuestionGroup, PaperSubQuestion } from "@/lib/generate-paper"
import {
  countTotalSubQuestions,
  getPaperTotalMarks,
  getTargetMarks,
  marksMatchBlueprint,
  recomputeAllMarks,
} from "@/lib/paper-editor"
import { Button } from "@/components/ui/button"
import { EditableField } from "@/components/generate-paper/EditableField"

/* ─── Logo Upload ─── */

function LogoUpload({ logo, onChange }: { logo: string; onChange: (dataUrl: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") onChange(reader.result)
    }
    reader.readAsDataURL(file)
  }

  if (logo) {
    return (
      <div className="relative inline-block">
        <img src={logo} alt="College logo" className="h-16 w-16 object-contain" />
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-destructive text-white shadow-sm hover:bg-destructive/80"
          aria-label="Remove logo"
        >
          <X className="size-3" />
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      className="flex h-16 w-16 flex-col items-center justify-center rounded-lg border border-dashed border-border/60 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
    >
      <ImagePlus className="size-4" />
      <span className="mt-0.5 text-[9px] font-medium">Logo</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
        aria-label="Upload college logo"
      />
    </button>
  )
}

/* ─── Instruction Editor ─── */

function InstructionEditor({
  instructions,
  onChange,
}: {
  instructions: string[]
  onChange: (instructions: string[]) => void
}) {
  function updateInstruction(index: number, value: string) {
    const updated = [...instructions]
    updated[index] = value
    onChange(updated)
  }

  function deleteInstruction(index: number) {
    if (instructions.length <= 1) return
    onChange(instructions.filter((_, i) => i !== index))
  }

  function addInstruction() {
    onChange([...instructions, ""])
  }

  function moveInstruction(from: number, to: number) {
    if (to < 0 || to >= instructions.length) return
    const updated = [...instructions]
    const [moved] = updated.splice(from, 1)
    updated.splice(to, 0, moved!)
    onChange(updated)
  }

  return (
    <div className="space-y-1">
      {instructions.map((instruction, i) => (
        <div key={i} className="group/inst flex items-start gap-2">
          <span className="mt-1 text-[12px] font-semibold text-black">
            ({i + 1})
          </span>
          <EditableField
            value={instruction}
            onChange={(v) => updateInstruction(i, v)}
            className="flex-1 text-[12px] leading-relaxed text-black"
            placeholder="Enter instruction..."
            label={`Instruction ${i + 1}`}
          />
          <span className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover/inst:opacity-100">
            <button
              type="button"
              onClick={() => moveInstruction(i, i - 1)}
              disabled={i === 0}
              className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:invisible"
              aria-label="Move up"
            >
              <ArrowUp className="size-3" />
            </button>
            <button
              type="button"
              onClick={() => moveInstruction(i, i + 1)}
              disabled={i >= instructions.length - 1}
              className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:invisible"
              aria-label="Move down"
            >
              <ArrowDown className="size-3" />
            </button>
            <button
              type="button"
              onClick={() => deleteInstruction(i)}
              className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              aria-label="Delete instruction"
            >
              <Trash2 className="size-3" />
            </button>
          </span>
        </div>
      ))}
      <button
        type="button"
        onClick={addInstruction}
        className="flex items-center gap-1 text-[11px] font-medium text-primary hover:text-primary/80"
      >
        <Plus className="size-3" />
        Add instruction
      </button>
    </div>
  )
}

/* ─── CO Editor ─── */

function CourseOutcomesEditor({
  show,
  onToggle,
  outcomes,
  onChange,
}: {
  show: boolean
  onToggle: (show: boolean) => void
  outcomes: string[]
  onChange: (outcomes: string[]) => void
}) {
  function updateCO(index: number, value: string) {
    const updated = [...outcomes]
    updated[index] = value
    onChange(updated)
  }

  function deleteCO(index: number) {
    onChange(outcomes.filter((_, i) => i !== index))
  }

  function addCO() {
    onChange([...outcomes, `CO${outcomes.length + 1}: `])
  }

  function moveCO(from: number, to: number) {
    if (to < 0 || to >= outcomes.length) return
    const updated = [...outcomes]
    const [moved] = updated.splice(from, 1)
    updated.splice(to, 0, moved!)
    onChange(updated)
  }

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[12px] font-bold uppercase tracking-wide text-black">Course Outcomes (CO)</span>
        <button
          type="button"
          onClick={() => onToggle(!show)}
          className={cn(
            "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
            show ? "bg-primary" : "bg-muted",
          )}
          role="switch"
          aria-checked={show}
          aria-label="Toggle course outcomes"
        >
          <span
            className={cn(
              "pointer-events-none inline-block size-4 rounded-full bg-white shadow-sm transition-transform",
              show ? "translate-x-4" : "translate-x-0",
            )}
          />
        </button>
        <span className="text-[11px] text-black/60">
          {show ? "Visible on paper" : "Hidden"}
        </span>
      </div>

      {show ? (
        <div className="space-y-1 pl-1">
          {outcomes.map((co, i) => (
            <div key={i} className="group/co flex items-start gap-2">
              <EditableField
                value={co}
                onChange={(v) => updateCO(i, v)}
                className="flex-1 text-[12px] leading-relaxed text-black"
                placeholder={`CO${i + 1}: ...`}
                label={`Course outcome ${i + 1}`}
              />
              <span className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover/co:opacity-100">
                <button
                  type="button"
                  onClick={() => moveCO(i, i - 1)}
                  disabled={i === 0}
                  className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:invisible"
                  aria-label="Move up"
                >
                  <ArrowUp className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() => moveCO(i, i + 1)}
                  disabled={i >= outcomes.length - 1}
                  className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:invisible"
                  aria-label="Move down"
                >
                  <ArrowDown className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCO(i)}
                  className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Delete CO"
                >
                  <Trash2 className="size-3" />
                </button>
              </span>
            </div>
          ))}
          <button
            type="button"
            onClick={addCO}
            className="flex items-center gap-1 text-[11px] font-medium text-primary hover:text-primary/80"
          >
            <Plus className="size-3" />
            Add CO
          </button>
        </div>
      ) : null}
    </div>
  )
}

/* ─── Question Table Row ─── */

function QuestionSubRow({
  question,
  subQ,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
  showCO,
}: {
  question: PaperQuestion
  subQ: PaperSubQuestion
  onUpdate: (updated: PaperSubQuestion) => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  canMoveUp: boolean
  canMoveDown: boolean
  showCO: boolean
}) {
  return (
    <tr className="group/row border-b border-black/15 last:border-b-0">
      <td className="px-2 py-2 text-[13px] font-semibold text-black align-top whitespace-nowrap">
        {question.label}
      </td>
      <td className="px-2 py-2 text-[13px] font-medium text-black align-top whitespace-nowrap">
        {subQ.label.toUpperCase()}
      </td>
      <td className="px-2 py-2 text-[13px] leading-[1.6] text-black align-top min-w-0">
        <EditableField
          value={subQ.text}
          onChange={(v) => onUpdate({ ...subQ, text: v })}
          multiline
          className="w-full text-[13px] leading-relaxed"
          placeholder="Enter question text..."
          label="Question text"
        />
      </td>
      <td className="px-2 py-2 text-[13px] font-semibold tabular-nums text-black align-top whitespace-nowrap text-center">
        <EditableField
          value={subQ.marks}
          onChange={(v) => onUpdate({ ...subQ, marks: parseInt(v) || 0 })}
          number
          className="w-10 text-center text-[12px]"
          label="Marks"
        />
      </td>
      {showCO ? (
        <td className="px-2 py-2 text-[12px] text-black/60 align-top whitespace-nowrap">
          <EditableField
            value={subQ.co ?? ""}
            onChange={(v) => onUpdate({ ...subQ, co: v })}
            className="w-12 text-[11px]"
            placeholder="CO"
            label="CO"
          />
        </td>
      ) : null}
      <td className="px-1 py-2 align-top">
        <span className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover/row:opacity-100">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={!canMoveUp}
            className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:invisible"
            aria-label="Move up"
          >
            <ArrowUp className="size-3" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={!canMoveDown}
            className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:invisible"
            aria-label="Move down"
          >
            <ArrowDown className="size-3" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            aria-label="Delete"
          >
            <Trash2 className="size-3" />
          </button>
        </span>
      </td>
    </tr>
  )
}

/* ─── Question Group Table ─── */

function QuestionGroupTable({
  group,
  showCO,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
}: {
  group: PaperQuestionGroup
  showCO: boolean
  onUpdate: (updated: PaperQuestionGroup) => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  canMoveUp: boolean
  canMoveDown: boolean
}) {
  function updateSubQ(qi: number, si: number, updated: PaperSubQuestion) {
    const questions = [...group.questions]
    const subQuestions = [...questions[qi]!.subQuestions]
    subQuestions[si] = updated
    questions[qi] = { ...questions[qi]!, subQuestions }
    onUpdate({ ...group, questions })
  }

  function deleteSubQ(qi: number, si: number) {
    const question = group.questions[qi]!
    if (question.subQuestions.length <= 1) return
    const questions = [...group.questions]
    questions[qi] = {
      ...question,
      subQuestions: question.subQuestions.filter((_, i) => i !== si),
    }
    onUpdate({ ...group, questions })
  }

  function addSubQ() {
    const questions = group.questions.map((q) => {
      const label = String.fromCharCode(97 + q.subQuestions.length)
      const lastMarks = q.subQuestions[q.subQuestions.length - 1]?.marks ?? 5
      return {
        ...q,
        subQuestions: [...q.subQuestions, { label, text: "", marks: lastMarks }],
      }
    })
    onUpdate({ ...group, questions })
  }

  function moveSubQ(qi: number, from: number, to: number) {
    if (to < 0 || to >= group.questions[qi]!.subQuestions.length) return
    const questions = [...group.questions]
    const subQuestions = [...questions[qi]!.subQuestions]
    const [moved] = subQuestions.splice(from, 1)
    subQuestions.splice(to, 0, moved!)
    questions[qi] = { ...questions[qi]!, subQuestions }
    onUpdate({ ...group, questions })
  }

  function addOrQuestion() {
    const lastQ = group.questions[group.questions.length - 1]
    if (!lastQ) return
    const newQ: PaperQuestion = {
      label: lastQ.label,
      marks: lastQ.marks,
      subQuestions: lastQ.subQuestions.map((sq) => ({ ...sq })),
    }
    onUpdate({
      ...group,
      questions: [...group.questions, newQ],
      type: "choice",
    })
  }

  const colCount = showCO ? 6 : 5

  return (
    <div className="group/g relative">
      {/* Hover controls */}
      <div className="absolute -left-6 top-0 flex flex-col gap-0.5 opacity-0 transition-opacity group-hover/g:opacity-100">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={!canMoveUp}
          className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:invisible"
          aria-label="Move group up"
        >
          <ArrowUp className="size-3" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={!canMoveDown}
          className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:invisible"
          aria-label="Move group down"
        >
          <ArrowDown className="size-3" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          aria-label="Delete group"
        >
          <Trash2 className="size-3" />
        </button>
      </div>

      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-black">
            <th className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black w-12">Q.No</th>
            <th className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black w-10">Part</th>
            <th className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black">Question</th>
            <th className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black w-14 text-center">Marks</th>
            {showCO ? (
              <th className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black w-14">CO</th>
            ) : null}
            <th className="w-16"></th>
          </tr>
        </thead>
        <tbody>
          {group.questions.map((question, qi) => {
            const rows: React.ReactNode[] = []

            if (qi > 0) {
              rows.push(
                <tr key={`or-${qi}`} className="border-b border-black/10">
                  <td colSpan={colCount} className="px-2 py-2 text-center">
                    <span className="text-[13px] font-bold text-black">OR</span>
                  </td>
                </tr>,
              )
            }

            question.subQuestions.forEach((sq, si) => {
              rows.push(
                <QuestionSubRow
                  key={`${qi}-${si}`}
                  question={question}
                  subQ={sq}
                  onUpdate={(updated) => updateSubQ(qi, si, updated)}
                  onDelete={() => deleteSubQ(qi, si)}
                  onMoveUp={() => moveSubQ(qi, si, si - 1)}
                  onMoveDown={() => moveSubQ(qi, si, si + 1)}
                  canMoveUp={si > 0}
                  canMoveDown={si < question.subQuestions.length - 1}
                  showCO={showCO}
                />,
              )
            })

            return rows
          })}
        </tbody>
      </table>

      {/* Group controls */}
      <div className="mt-1.5 flex items-center gap-3 opacity-0 transition-opacity group-hover/g:opacity-100">
        <button
          type="button"
          onClick={addSubQ}
          className="flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-primary hover:bg-primary/[0.06]"
        >
          <Plus className="size-3" />
          Sub-Q
        </button>
        {group.type !== "choice" ? (
          <button
            type="button"
            onClick={addOrQuestion}
            className="flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-primary hover:bg-primary/[0.06]"
          >
            <Plus className="size-3" />
            Add OR
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => {
            const lastQ = group.questions[group.questions.length - 1]
            if (!lastQ) return
            const newQ: PaperQuestion = {
              label: `Q.${group.questions.length + 1}`,
              marks: lastQ.marks,
              subQuestions: lastQ.subQuestions.map((sq) => ({ ...sq, text: "" })),
            }
            onUpdate({
              ...group,
              questions: [...group.questions, newQ],
              type: "choice",
            })
          }}
          className="flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-primary hover:bg-primary/[0.06]"
        >
          <Plus className="size-3" />
          Add OR Question
        </button>
      </div>
    </div>
  )
}

/* ─── Main PaperEditor ─── */

export function PaperEditor({
  paper,
  originalPaper,
  onChange,
  onDownload,
  onGenerateAnother,
  onSave,
  paperId,
  downloading,
}: {
  paper: GeneratedPaper
  originalPaper?: GeneratedPaper
  onChange: (paper: GeneratedPaper) => void
  onDownload: (format: "pdf" | "docx") => void
  onGenerateAnother: () => void
  onSave?: (paper: GeneratedPaper, paperId: string) => void
  paperId?: string
  downloading: "pdf" | "docx" | null
}) {
  const [restoreConfirm, setRestoreConfirm] = useState(false)

  console.log("[PAPER MARK DEBUG] PaperEditor received paper", {
    set: paper.set,
    metadataMaxMarks: paper.metadata.maximumMarks,
    blueprintMaxMarks: paper.blueprint?.maximumMarks,
    blueprintTotalMarks: paper.blueprint?.totalMarks,
    blueprintPatternId: paper.blueprint?.patternId,
    questionGroups: paper.questionGroups.map(g => ({ unit: g.unit, type: g.type, totalMarks: g.totalMarks, questionMarks: g.questions.map(q => q.marks) })),
    computedTotal: paper.questionGroups.reduce((sum, g) => sum + (g.type === "choice" ? g.questions[0]?.marks ?? 0 : g.questions.reduce((s, q) => s + q.marks, 0)), 0)
  })

  const totalMarks = useMemo(() => getPaperTotalMarks(paper), [paper])
  const targetMarks = useMemo(() => getTargetMarks(paper), [paper])
  const matchesBp = useMemo(() => marksMatchBlueprint(paper), [paper])
  const totalSubQ = useMemo(() => countTotalSubQuestions(paper), [paper])

  const updateMetadata = useCallback(
    (field: keyof typeof paper.metadata, value: string | number | boolean | string[]) => {
      onChange({
        ...paper,
        metadata: { ...paper.metadata, [field]: value },
      })
    },
    [paper, onChange],
  )

  const updateInstructions = useCallback(
    (instructions: string[]) => {
      onChange({
        ...paper,
        metadata: { ...paper.metadata, instructions },
      })
    },
    [paper, onChange],
  )

  const updateCourseOutcomes = useCallback(
    (courseOutcomes: string[]) => {
      onChange({
        ...paper,
        metadata: { ...paper.metadata, courseOutcomes },
      })
    },
    [paper, onChange],
  )

  const updateGroup = useCallback(
    (index: number, updated: PaperQuestionGroup) => {
      const questionGroups = [...paper.questionGroups]
      questionGroups[index] = updated
      const recalculated = recomputeAllMarks({ ...paper, questionGroups })
      onChange(recalculated)
    },
    [paper, onChange],
  )

  const deleteGroup = useCallback(
    (index: number) => {
      if (paper.questionGroups.length <= 1) return
      const questionGroups = paper.questionGroups.filter((_, i) => i !== index)
      const recalculated = recomputeAllMarks({ ...paper, questionGroups })
      onChange(recalculated)
    },
    [paper, onChange],
  )

  const moveGroup = useCallback(
    (from: number, to: number) => {
      if (to < 0 || to >= paper.questionGroups.length) return
      const questionGroups = [...paper.questionGroups]
      const [moved] = questionGroups.splice(from, 1)
      questionGroups.splice(to, 0, moved!)
      const recalculated = recomputeAllMarks({ ...paper, questionGroups })
      onChange(recalculated)
    },
    [paper, onChange],
  )

  const addGroup = useCallback(() => {
    const num = paper.questionGroups.length + 1
    const newGroup: PaperQuestionGroup = {
      number: num,
      unit: "",
      type: "choice",
      questions: [
        { label: `Q.${num}`, marks: 10, subQuestions: [{ label: "a", text: "", marks: 5 }, { label: "b", text: "", marks: 5 }] },
        { label: `Q.${num}`, marks: 10, subQuestions: [{ label: "a", text: "", marks: 5 }, { label: "b", text: "", marks: 5 }] },
      ],
      totalMarks: 10,
    }
    const questionGroups = [...paper.questionGroups, newGroup]
    const recalculated = recomputeAllMarks({ ...paper, questionGroups })
    onChange(recalculated)
  }, [paper, onChange])

  const m = paper.metadata

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-clay-sm">
      {/* Editor chrome bar */}
      <div className="border-b border-border/60 bg-muted/30 px-5 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Paper Editor
            </h2>
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              Click any field to edit directly. Updates are instant.
            </p>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
            {paper.set}
          </span>
        </div>
      </div>

      {/* Paper document */}
      <div className="px-5 py-6 sm:px-8 sm:py-8 paper-document">
        <div className="mx-auto max-w-2xl">

          {/* ── HEADER ── */}
          <header className="text-center border-b-2 border-black pb-4">
            {m.logo ? (
              <div className="mb-3">
                <LogoUpload logo={m.logo} onChange={(v) => updateMetadata("logo", v)} />
              </div>
            ) : (
              <div className="mb-3">
                <LogoUpload logo={m.logo} onChange={(v) => updateMetadata("logo", v)} />
              </div>
            )}
            <EditableField
              value={m.college}
              onChange={(v) => updateMetadata("college", v)}
              className="block mx-auto text-center text-[15px] font-bold tracking-wide text-black max-w-md uppercase"
              placeholder="College / Institute Name"
              label="College name"
            />
            <div className="mt-1.5 text-[12px] text-black/70">
              SESSION:{" "}
              <EditableField
                value={m.session}
                onChange={(v) => updateMetadata("session", v)}
                className="w-24 text-[12px] font-medium text-black"
                placeholder="2026-27"
                label="Session"
              />
            </div>
            <EditableField
              value={m.examination}
              onChange={(v) => updateMetadata("examination", v)}
              className="block mt-2 text-[14px] font-bold text-black max-w-sm mx-auto"
              placeholder="Examination Name"
              label="Examination name"
            />
            <div className="mt-1 text-[12px] text-black/70">
              <EditableField
                value={m.programme}
                onChange={(v) => updateMetadata("programme", v)}
                className="w-16 text-[12px] font-medium text-black"
                placeholder="B.Tech"
                label="Programme"
              />
              {" in "}
              <EditableField
                value={m.branch}
                onChange={(v) => updateMetadata("branch", v)}
                className="w-48 text-[12px] font-medium text-black"
                placeholder="Computer Sci. & Engineering"
                label="Branch"
              />
              ,
            </div>
            <div className="text-[12px] text-black/70">
              <EditableField
                value={m.semester}
                onChange={(v) => updateMetadata("semester", v)}
                className="w-36 text-[12px] font-medium text-black"
                placeholder="Semester - VII"
                label="Semester"
              />
              {" ("}
              <EditableField
                value={m.scheme}
                onChange={(v) => updateMetadata("scheme", v)}
                className="w-12 text-[12px] font-medium text-black"
                placeholder="CBCS"
                label="Scheme"
              />
              {")"}
            </div>
          </header>

          {/* ── SUBJECT LINE ── */}
          <div className="mt-4 text-center">
            <p className="text-[13px] text-black">
              Subject Name:{" "}
              <EditableField
                value={m.subject}
                onChange={(v) => updateMetadata("subject", v)}
                className="font-semibold text-black max-w-xs inline"
                placeholder="Subject Name"
                label="Subject name"
              />
            </p>
            <p className="text-[13px] text-black">
              Subject Code:{" "}
              <EditableField
                value={m.subjectCode}
                onChange={(v) => updateMetadata("subjectCode", v)}
                className="w-20 font-semibold text-black inline"
                placeholder="CS-401"
                label="Subject code"
              />
            </p>
          </div>

          {/* ── DATE / TIME / MARKS ── */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-[13px] text-black">
            <span>
              Date:{" "}
              <EditableField
                value={m.date}
                onChange={(v) => updateMetadata("date", v)}
                className="w-28 text-[13px] font-semibold text-black inline"
                placeholder="DD/MM/YYYY"
                label="Date"
              />
            </span>
            <span>
              Time:{" "}
              <EditableField
                value={m.time}
                onChange={(v) => updateMetadata("time", v)}
                className="w-40 text-[13px] font-semibold text-black inline"
                placeholder="10 AM to 11:30 AM"
                label="Time"
              />
            </span>
            <span>
              Max Marks:{" "}
              <EditableField
                value={m.maximumMarks}
                onChange={(v) => updateMetadata("maximumMarks", parseInt(v) || 0)}
                number
                className="w-12 text-center text-[13px] font-bold text-black inline"
                placeholder="70"
                label="Maximum marks"
              />
            </span>
          </div>

          {/* ── MARKS WARNING ── */}
          {!matchesBp ? (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/[0.06] px-3 py-2.5">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              <div className="text-[12px] leading-relaxed">
                <p className="font-medium text-foreground">
                  Question marks ({totalMarks}) do not match the selected {targetMarks}-mark pattern.
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  Maximum Marks has been auto-updated to {totalMarks}. Adjust question marks or max marks to fix.
                </p>
              </div>
            </div>
          ) : null}

          {/* ── INSTRUCTIONS ── */}
          <div className="mt-5 border-t border-black/20 pt-3">
            <p className="text-[12px] font-bold uppercase tracking-wide text-black mb-2">
              INSTRUCTIONS TO THE CANDIDATE
            </p>
            <InstructionEditor
              instructions={m.instructions}
              onChange={updateInstructions}
            />
          </div>

          {/* ── COURSE OUTCOMES ── */}
          <CourseOutcomesEditor
            show={m.showCourseOutcomes}
            onToggle={(show) => updateMetadata("showCourseOutcomes", show)}
            outcomes={m.courseOutcomes}
            onChange={updateCourseOutcomes}
          />

          {/* ── QUESTIONS ── */}
          <div className="mt-6 flex flex-col gap-6">
            {paper.questionGroups.map((group, gi) => (
              <QuestionGroupTable
                key={group.number}
                group={group}
                showCO={m.showCourseOutcomes}
                onUpdate={(updated) => updateGroup(gi, updated)}
                onDelete={() => deleteGroup(gi)}
                onMoveUp={() => moveGroup(gi, gi - 1)}
                onMoveDown={() => moveGroup(gi, gi + 1)}
                canMoveUp={gi > 0}
                canMoveDown={gi < paper.questionGroups.length - 1}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={addGroup}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border/60 py-3 text-[12px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Plus className="size-4" />
            Add Question Group
          </button>

          {/* ── FOOTER TEXT ── */}
          <div className="mt-8 border-t border-black/20 pt-4 text-center">
            <EditableField
              value={m.footerText}
              onChange={(v) => updateMetadata("footerText", v)}
              className="block mx-auto text-center text-[12px] font-semibold text-black max-w-sm"
              placeholder="Footer text (e.g. Best of Luck)"
              label="Footer text"
            />
          </div>

          <p className="mt-4 text-center text-[11px] text-black/50">
            {totalSubQ} sub-questions · Total: {totalMarks} / {targetMarks} marks
          </p>
        </div>
      </div>

      {/* ── EDITOR FOOTER ── */}
      <div className="border-t border-border/60 bg-muted/30 px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {!matchesBp ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/10 px-2.5 py-1 text-[11px] font-medium text-warning">
                  <AlertTriangle className="size-3" aria-hidden="true" />
                  Modified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
                  <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                  Marks Match
                </span>
              )}
              <span className="text-[12px] text-muted-foreground">
                {totalMarks} marks · {paper.questionGroups.length} groups · {totalSubQ} sub-questions
              </span>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
            <Button type="button" variant="outline" onClick={onGenerateAnother}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Regenerate
            </Button>
            {!matchesBp ? (
              <Button type="button" variant="outline" onClick={() => setRestoreConfirm(true)}>
                <RefreshCw className="size-4" aria-hidden="true" />
                Restore Blueprint
              </Button>
            ) : null}
            {paperId && onSave ? (
              <Button
                type="button"
                variant="default"
                onClick={() => onSave(paper, paperId)}
                disabled={downloading !== null}
              >
                <FileText className="size-4" aria-hidden="true" />
                Save
              </Button>
            ) : null}
            <Button
              type="button"
              variant="secondary"
              onClick={() => onDownload("docx")}
              disabled={downloading !== null}
            >
              <FileText className="size-4" aria-hidden="true" />
              {downloading === "docx" ? "Preparing…" : "Download DOCX"}
            </Button>
            <Button type="button" onClick={() => onDownload("pdf")} disabled={downloading !== null}>
              <FileDown className="size-4" aria-hidden="true" />
              {downloading === "pdf" ? "Preparing…" : "Download PDF"}
            </Button>
          </div>
        </div>
      </div>

      {/* ── RESTORE CONFIRM ── */}
      {restoreConfirm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="mx-4 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-lg">
            <h3 className="text-base font-semibold text-foreground">Restore Blueprint?</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              This will discard all manual edits and restore the paper to its original generated state.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <Button type="button" variant="outline" onClick={() => setRestoreConfirm(false)}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (originalPaper) onChange(structuredClone(originalPaper))
                  setRestoreConfirm(false)
                }}
              >
                Restore Original
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
