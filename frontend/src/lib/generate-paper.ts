import { paperToText } from "@/lib/paper-editor"
import { getSubjectById } from "@/lib/academic-subjects"
import type { Question } from "@/lib/question-bank"
import { findCompatiblePattern } from "@/lib/paper-pattern"
import { buildBlueprint } from "@/lib/blueprint"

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

function unitToLogicalIndex(unit: string): number {
  if (!unit) return 0
  const u = unit.trim().toUpperCase()
  // Try to capture roman numeral I-V or digit 1-5 after optional UNIT/UNIT-/
  const match = u.match(/(?:UNIT[\s-]*)?(I{1,3}V?|IV|V|[1-5])/)
  if (!match) return 0
  const val = match[1]
  if (/^\d+$/.test(val)) return parseInt(val, 10)
  const romanMap: Record<string, number> = { I:1, II:2, III:3, IV:4, V:5 }
  return romanMap[val] ?? 0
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

export function generatePaper(subjectId: string, targetMarks: number, set: PaperSet, questions: Question[] = []): GeneratedPaper {
  console.log("[PAPER MARK DEBUG] generatePaper called", { subjectId, targetMarks, set, questionCount: questions.length })
  const subjectQuestions = questions.filter((q) => q.subject === subjectId || q.subjectId === subjectId)

  if (subjectQuestions.length === 0) {
    throw new Error(`No questions available for subject ${subjectId}`)
  }

  // Resolve a blueprint that matches the requested total marks
  const pattern = findCompatiblePattern(targetMarks)
  console.log("[PAPER MARK DEBUG] findCompatiblePattern result", { targetMarks, pattern: pattern ? { id: pattern.id, value: pattern.value, maximumMarks: pattern.maximumMarks } : null })
  if (!pattern) {
    throw new Error(`No compatible paper pattern for ${targetMarks} marks`)
  }

  // Build blueprint from pattern (this gives us questionGroups with marks, alternatives, sub-questions)
  const blueprint = buildBlueprint(pattern.value, targetMarks, subjectId, subjectQuestions)
  console.log("[PAPER MARK DEBUG] Blueprint built", { patternId: blueprint.patternId, maximumMarks: blueprint.maximumMarks, totalMarks: blueprint.totalMarks, questionGroups: blueprint.questionGroups.map(g => ({ unit: g.unit, totalMarks: g.totalMarks, questionMarks: g.questions.map(q => q.marks) })) })

  // Group questions by logical unit index (1-5)
  const byLogicalUnit: Record<number, Question[]> = {}
  for (const q of subjectQuestions) {
    const idx = unitToLogicalIndex(q.unit || '')
    if (idx === 0) continue
    if (!byLogicalUnit[idx]) byLogicalUnit[idx] = []
    byLogicalUnit[idx].push(q)
  }

  const questionGroups = blueprint.questionGroups.map((group, idx) => {
    const logicalIdx = unitToLogicalIndex(group.unit)
    const unitQuestions = byLogicalUnit[logicalIdx] || []
    const subQCount = group.questions[0]?.subQuestions.length || 2
    const neededPerAlt = subQCount
    const alternatives = group.questions.length // should be 2 for choice
    const totalNeeded = neededPerAlt * alternatives
    const shift = set === "A" ? 0 : (set === "B" ? 1 : 2)
    const start = shift * neededPerAlt
    const selected = unitQuestions.slice(start, start + totalNeeded)

    if (selected.length < totalNeeded) {
      throw new Error(`Not enough approved questions in unit ${group.unit} for Set ${set} (need ${totalNeeded}, have ${unitQuestions.length})`)
    }

    const alternativeQuestions = group.questions.map((alt, altIdx) => {
      const partQuestions = selected.slice(altIdx * neededPerAlt, (altIdx + 1) * neededPerAlt)
      const subQuestions = partQuestions.map((q: Question, si: number) => ({
        label: String.fromCharCode(97 + si),
        text: q.text || q.modelAnswer || 'Question text unavailable',
        marks: alt.subQuestions[si]?.marks ?? Math.round(alt.marks / neededPerAlt),
        bloomLevel: q.bloomLevel,
        difficulty: q.difficulty,
        co: q.co,
      }))
      return {
        label: alt.label,
        marks: alt.marks,
        subQuestions,
      }
    })

    const groupMarks = group.type === "choice" ? group.questions[0]!.marks : alternativeQuestions.reduce((s, a) => s + a.marks, 0)
    return {
      number: idx + 1,
      unit: group.unit,
      type: group.type,
      questions: alternativeQuestions,
      totalMarks: groupMarks,
    }
  })

  const normalizedGroups = normalizeQuestionNumbers(questionGroups)

  const result = {
    set,
    metadata: buildMetadata(blueprint, normalizedGroups, subjectId),
    blueprint,
    questionGroups: normalizedGroups,
    generatedAt: new Date().toLocaleString(),
  }
  const computedTotal = result.questionGroups.reduce((sum, g) => {
    if (g.type === "choice") {
      return sum + (g.questions[0]?.marks ?? 0)
    }
    return sum + g.questions.reduce((s, q) => s + q.marks, 0)
  }, 0)
  const qgSummary = result.questionGroups.map(g => ({
    unit: g.unit,
    type: g.type,
    totalMarks: g.totalMarks,
    questions: g.questions.map(q => ({
      label: q.label,
      marks: q.marks,
      subQuestions: q.subQuestions.map(sq => ({ label: sq.label, marks: sq.marks }))
    }))
  }))
  console.log("[PAPER MARK DEBUG] Final generated paper", {
    set: result.set,
    metadataMaxMarks: result.metadata.maximumMarks,
    blueprintMaxMarks: result.blueprint.maximumMarks,
    blueprintTotalMarks: result.blueprint.totalMarks,
    questionGroupsTotal: computedTotal,
    questionGroups: qgSummary
  })
  return result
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