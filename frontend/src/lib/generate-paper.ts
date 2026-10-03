import { paperToText } from "@/lib/paper-editor"
import { getSubjectById } from "@/lib/academic-subjects"
import type { Question } from "@/lib/question-bank"

export type PaperSet = "A" | "B" | "C"

export interface PaperSubQuestion {
  label: string
  text: string
  marks: number
  bloomLevel?: string
  difficulty?: string
  co?: string
}

export interface PaperQuestion {
  label: string
  marks: number
  subQuestions: PaperSubQuestion[]
}

export interface PaperQuestionGroup {
  number: number
  unit: string
  type: "compulsory" | "choice"
  questions: PaperQuestion[]
  totalMarks: number
}

export interface PaperMetadata {
  logo: string
  college: string
  session: string
  examination: string
  programme: string
  branch: string
  semester: string
  scheme: string
  subject: string
  subjectCode: string
  date: string
  time: string
  maximumMarks: number
  instructions: string[]
  showCourseOutcomes: boolean
  courseOutcomes: string[]
  footerText: string
}

export interface GeneratedPaper {
  set: PaperSet
  metadata: PaperMetadata
  blueprint: any
  questionGroups: PaperQuestionGroup[]
  generatedAt: string
}

export function normalizeQuestionNumbers(groups: PaperQuestionGroup[]): PaperQuestionGroup[] {
  let nextNumber = 1
  return groups.map((group) => {
    const questions = group.questions.map((q) => {
      const number = nextNumber++
      const subQuestions = q.subQuestions.map((sq, si) => ({
        ...sq,
        label: String.fromCharCode(97 + si),
      }))
      return { ...q, label: `Q.${number}`, subQuestions }
    })
    return { ...group, questions }
  })
}

function buildUnitBlueprint(targetMarks: number, questions: Question[]): any {
  // Group approved questions by unit
  const byUnit: Record<string, Question[]> = {}
  for (const q of questions) {
    const unit = q.unit || 'General'
    if (!byUnit[unit]) byUnit[unit] = []
    byUnit[unit].push(q)
  }
  const units = Object.keys(byUnit).sort()
  const unitCount = units.length
  if (unitCount === 0) {
    throw new Error('No units found in approved questions')
  }
  // Determine questions per unit to reach targetMarks with equal slot marks
  // Assume 2 questions per unit as default for 5 units -> 10 questions
  const questionsPerUnit = 2
  const adjustedSlotMarks = Math.floor(targetMarks / (units.length * questionsPerUnit))
  const remainder = targetMarks - adjustedSlotMarks * units.length * questionsPerUnit
  // Build blueprint groups per unit
  const questionGroups = units.map((unit: string, idx: number) => {
    const unitQuestions = byUnit[unit]
    const needed = questionsPerUnit
    const selected = unitQuestions.slice(0, needed)
    if (selected.length < needed) {
      throw new Error(`Not enough approved questions in unit ${unit} (need ${needed}, have ${unitQuestions.length})`)
    }
    const subQuestions = selected.map((q: Question, si: number) => ({
      label: String.fromCharCode(97 + si),
      text: q.text || q.modelAnswer || 'Question text unavailable',
      marks: adjustedSlotMarks + (idx * questionsPerUnit + si < remainder ? 1 : 0),
      bloomLevel: q.bloomLevel,
      difficulty: q.difficulty,
      co: q.co,
    }))
    const groupMarks = subQuestions.reduce((s, sq) => s + sq.marks, 0)
    return {
      number: idx + 1,
      unit,
      type: 'compulsory',
      questions: [{
        label: `Q.${idx + 1}`,
        marks: groupMarks,
        subQuestions,
      }],
      totalMarks: groupMarks,
    }
  })
  return {
    patternId: 'auto-unit',
    patternLabel: 'Auto unit-wise',
    maximumMarks: targetMarks,
    totalMarks: targetMarks,
    questionGroups,
  }
}

export function generatePaper(subjectId: string, targetMarks: number, set: PaperSet, questions: Question[] = []): GeneratedPaper {
  const subjectQuestions = questions.filter((q) => q.subject === subjectId || q.subjectId === subjectId)

  if (subjectQuestions.length === 0) {
    throw new Error(`No questions available for subject ${subjectId}`)
  }

  // Build unit-aware blueprint
  const blueprint = buildUnitBlueprint(targetMarks, subjectQuestions)

  // Flatten selected questions in order of blueprint groups
  const selectedQuestions: Question[] = []
  for (const group of blueprint.questionGroups) {
    const unit = group.unit
    const unitQuestions = subjectQuestions.filter(q => q.unit === unit)
    // pick first needed questions not already used
    for (const q of unitQuestions) {
      if (!selectedQuestions.some(sq => sq.id === q.id)) {
        selectedQuestions.push(q)
        if (selectedQuestions.length >= group.questions[0].subQuestions.length) break
      }
    }
  }

  // Build final questionGroups using blueprint groups (already have subQuestions with marks)
  const questionGroups = blueprint.questionGroups.map((group: any, idx: number) => ({
    ...group,
    number: idx + 1,
  }))

  const normalizedGroups = normalizeQuestionNumbers(questionGroups)

  return {
    set,
    metadata: buildMetadata(blueprint, normalizedGroups, subjectId),
    blueprint,
    questionGroups: normalizedGroups,
    generatedAt: new Date().toLocaleString(),
  }
}

export function buildMetadata(blueprint: any, questionGroups?: PaperQuestionGroup[], subjectId?: string): PaperMetadata {
  let instructionText = "Solve as per instructions."
  if (questionGroups) {
    const orPairs: string[] = []
    let qIdx = 0
    for (const group of questionGroups) {
      if (group.type === "choice" && group.questions.length >= 2) {
        const labels = group.questions.map((q) => q.label)
        orPairs.push(`${labels[0]} or ${labels[1]}`)
      }
      qIdx++
    }
    if (orPairs.length > 0) {
      instructionText = `Solve ${orPairs.map((p) => `(${p})`).join(", ")}. Each pair is an OR choice.`
    }
  }

  const subject = subjectId ? getSubjectById(subjectId) : null

  return {
    logo: "",
    college: "Nagpur Institute of Technology",
    session: "2026-27",
    examination: "Mid Semester Test - 1",
    programme: "B.Tech",
    branch: "Computer Sci. & Engineering",
    semester: subject ? `Semester - ${subject.semester}` : "Semester - VII",
    scheme: "CBCS",
    subject: subject?.name ?? "Subject",
    subjectCode: subject?.code ?? "CODE",
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }),
    time: "10 AM to 11:30 AM",
    maximumMarks: blueprint.maximumMarks,
    instructions: [
      instructionText,
      "Assume suitable data wherever necessary.",
      "All questions carry marks as indicated.",
      "Draw neat and labelled diagrams wherever necessary.",
    ],
    showCourseOutcomes: false,
    courseOutcomes: subject?.courseOutcomes?.map((co) => `${co.code}: ${co.description}`) ?? [],
    footerText: "**** Best Luck ****",
  }
}

export function downloadPaper(paper: GeneratedPaper, _format: "pdf" | "docx"): void {
  const blob = new Blob([paperToText(paper)], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = `set-${paper.set.toLowerCase()}-paper.txt`
  anchor.click()
  URL.revokeObjectURL(url)
}
