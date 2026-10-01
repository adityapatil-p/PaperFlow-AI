import { useState, useMemo } from "react"
import { Plus, Trash2, GripVertical } from "lucide-react"

import { cn } from "@/lib/utils"
import { type BlueprintSection, type QuestionType } from "@/lib/blueprint"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: "mcq", label: "MCQ" },
  { value: "very-short-answer", label: "Very Short Answer" },
  { value: "short-answer", label: "Short Answer" },
  { value: "long-answer", label: "Long Answer" },
  { value: "descriptive", label: "Descriptive" },
  { value: "case-study", label: "Case Study" },
]

export function SectionEditor({
  sections,
  onChange,
  locked,
  totalMarks,
}: {
  sections: BlueprintSection[]
  onChange: (sections: BlueprintSection[]) => void
  locked: boolean
  totalMarks: number
}) {
  const [editingId, setEditingId] = useState<string | null>(null)

  const sectionsTotal = useMemo(
    () => sections.reduce((sum, s) => sum + s.totalMarks, 0),
    [sections],
  )

  const isValid = sectionsTotal === totalMarks && sections.length > 0

  function updateSection(id: string, field: keyof BlueprintSection, value: string | number) {
    if (locked) return
    onChange(
      sections.map((s) => {
        if (s.id !== id) return s
        const next = { ...s, [field]: value }
        const qc = field === "questionCount" ? Number(value) : next.questionCount
        const mpq = field === "marksPerQuestion" ? Number(value) : next.marksPerQuestion
        return { ...next, totalMarks: qc * mpq }
      }),
    )
  }

  function addSection() {
    if (locked) return
    const newSection: BlueprintSection = {
      id: crypto.randomUUID(),
      label: `Section ${sections.length + 1}`,
      questionType: "short-answer",
      questionCount: 1,
      marksPerQuestion: 1,
      totalMarks: 1,
    }
    onChange([...sections, newSection])
    setEditingId(newSection.id)
  }

  function removeSection(id: string) {
    if (locked) return
    onChange(sections.filter((s) => s.id !== id))
  }

  function handleQuestionCountChange(id: string, value: string) {
    const num = Math.max(1, parseInt(value) || 1)
    updateSection(id, "questionCount", num)
  }

  function handleMarksPerQuestionChange(id: string, value: string) {
    const num = Math.max(1, parseInt(value) || 1)
    updateSection(id, "marksPerQuestion", num)
  }

  function handleLabelChange(id: string, value: string) {
    updateSection(id, "label", value)
  }

  function handleTypeChange(id: string, value: QuestionType) {
    updateSection(id, "questionType", value)
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="text-lg font-semibold">Paper Structure</h3>
        <div className={cn(
          "px-3 py-1 rounded-full text-sm font-medium",
          isValid ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
        )}>
          {isValid ? "✓ Total matches" : `⚠ Total ${sectionsTotal} / ${totalMarks}`}
        </div>
      </div>

      <div className="space-y-3">
        {sections.map((section) => (
          <div
            key={section.id}
            className={cn(
              "flex items-center gap-3 p-3 rounded-xl border transition-colors",
              editingId === section.id
                ? "border-primary/50 bg-primary/[0.02]"
                : "border-border hover:border-border/80"
            )}
          >
            <GripVertical className="text-muted-foreground cursor-grab" aria-hidden="true" />

            <Input
              placeholder="Section label"
              value={section.label}
              onChange={(e) => handleLabelChange(section.id, e.target.value)}
              disabled={locked}
              className="w-36"
            />

            <Select
              value={section.questionType}
              onValueChange={(v) => handleTypeChange(section.id, v as QuestionType)}
              disabled={locked}
              options={QUESTION_TYPES.map((t) => ({ value: t.value, label: t.label }))}
              className="w-40"
            />

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Count</span>
              <Input
                type="number"
                min={1}
                value={section.questionCount}
                onChange={(e) => handleQuestionCountChange(section.id, e.target.value)}
                disabled={locked}
                className="w-20"
              />
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Marks each</span>
              <Input
                type="number"
                min={1}
                value={section.marksPerQuestion}
                onChange={(e) => handleMarksPerQuestionChange(section.id, e.target.value)}
                disabled={locked}
                className="w-20"
              />
            </div>

            <div className="ml-auto flex items-center gap-2 text-sm font-medium text-primary">
              = {section.totalMarks} marks
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setEditingId(editingId === section.id ? null : section.id)}
              disabled={locked}
              aria-label={editingId === section.id ? "Done editing" : "Edit"}
            >
              {editingId === section.id ? <span className="text-xs text-success">✓</span> : <span className="text-xs">✎</span>}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeSection(section.id)}
              disabled={locked || sections.length === 1}
              aria-label="Remove section"
            >
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </div>
        ))}

        <Button variant="outline" onClick={addSection} disabled={locked} className="w-full">
          <Plus className="size-4 mr-2" />
          Add Section
        </Button>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Each section total = Count × Marks each. Blueprint total must equal {totalMarks} marks.
      </p>
    </section>
  )
}