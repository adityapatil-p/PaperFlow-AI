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

function chooseQuestionSet(questionPool: Question[], targetMarks: number): Question[] {
  const validQuestions = questionPool.filter((question) => Number(question.marks ?? 0) > 0)
  if (validQuestions.length === 0) return []

  const sorted = [...validQuestions].sort((a, b) => (Number(b.marks ?? 0) - Number(a.marks ?? 0)))
  const chosen: Question[] = []
  let total = 0

  for (const question of sorted) {
    const marks = Number(question.marks ?? 0)
    if (total + marks > targetMarks && total !== targetMarks) {
      continue
    }
    chosen.push(question)
    total += marks
    if (total >= targetMarks) break
  }

  if (total === targetMarks) return chosen
  if (chosen.length === 0) return [sorted[0]!]
  return chosen
}

function buildAutoBlueprint(subjectId: string, targetMarks: number, questions: Question[]): any {
  const pattern = findCompatiblePattern(targetMarks)
  if (pattern) {
    return buildBlueprint(pattern.value, targetMarks, subjectId, questions)
  }

  const validQuestions = questions.filter((q) => Number(q.marks ?? 0) > 0)
  if (validQuestions.length === 0) {
    return {
      patternId: "auto",
      patternLabel: "Auto-generated",
      university: "",
      maximumMarks: targetMarks,
      totalMarks: targetMarks,
      duration: "3 Hours",
      totalUnits: 0,
      instructions: ["Auto-generated blueprint - no compatible pattern found"],
      questionGroups: [],
      totalQuestions: 0,
      choiceQuestions: 0,
      validationErrors: [`No compatible pattern for ${targetMarks} marks`],
      subjectId,
    }
  }

  const marksPerQuestion = validQuestions[0]?.marks ?? 7
  const questionsNeeded = Math.ceil(targetMarks / marksPerQuestion)
  const groupsNeeded = Math.max(1, questionsNeeded)

  const questionGroups = Array.from({ length: groupsNeeded }, (_, i) => {
    const subQLabels = ["a", "b"].slice(0, Math.max(1, Math.ceil(marksPerQuestion / 7)))
    const subQMarks = Math.ceil(marksPerQuestion / subQLabels.length)
    return {
      number: i + 1,
      unit: validQuestions[i]?.unit || `Unit ${i + 1}`,
      type: "compulsory",
      questions: [{
        label: `Q.${i + 1}`,
        marks: subQLabels.length * subQMarks,
        subQuestions: subQLabels.map((label) => ({
          label,
          marks: subQMarks,
          type: "compulsory",
          bloomLevel: validQuestions[i]?.bloomLevel ?? "understand",
          difficulty: "medium",
        })),
      }],
      totalMarks: subQLabels.length * subQMarks,
    }
  })

  const totalQuestions = questionGroups.reduce((sum, g) => sum + g.questions[0].subQuestions.length, 0)

  return {
    patternId: "auto",
    patternLabel: "Auto-generated",
    university: "",
    maximumMarks: targetMarks,
    totalMarks: targetMarks,
    duration: "3 Hours",
    totalUnits: groupsNeeded,
    instructions: ["Auto-generated blueprint based on available questions"],
    questionGroups,
    totalQuestions,
    choiceQuestions: 0,
    validationErrors: [],
    subjectId,
  }
}

export function generatePaper(subjectId: string, targetMarks: number, set: PaperSet, questions: Question[] = []): GeneratedPaper {
  const subjectQuestions = questions.filter((q) => q.subject === subjectId || q.subjectId === subjectId)

  if (subjectQuestions.length === 0) {
    throw new Error(`No questions available for subject ${subjectId}`)
  }

  const selectedQuestions = chooseQuestionSet(subjectQuestions, targetMarks)

  if (selectedQuestions.length === 0) {
    throw new Error(`No valid real questions found for ${subjectId}`)
  }

  const selectedMarks = selectedQuestions.reduce((sum, question) => sum + Number(question.marks ?? 0), 0)
  if (selectedMarks !== targetMarks) {
    throw new Error(`Real questions total ${selectedMarks} marks; required exactly ${targetMarks}.`)
  }

  // Build auto blueprint for metadata and structure
  const blueprint = buildAutoBlueprint(subjectId, targetMarks, subjectQuestions)

  let selectedIndex = 0
  const questionGroups: PaperQuestionGroup[] = blueprint.questionGroups.map((blueprintGroup: any, groupIndex: number) => {
    const blueprintQuestion = blueprintGroup.questions[0]
    const subQuestionTemplates = blueprintQuestion?.subQuestions ?? []
    const groupQuestionCount = Math.max(1, subQuestionTemplates.length)
    const groupQuestions = selectedQuestions.slice(selectedIndex, selectedIndex + groupQuestionCount)
    selectedIndex += groupQuestions.length

    if (groupQuestions.length !== groupQuestionCount) {
      throw new Error(`Not enough real questions to fill blueprint group ${blueprintGroup.number}.`)
    }

    const subQuestions = groupQuestions.map((question, subIndex) => ({
      label: String.fromCharCode(97 + subIndex),
      text: question.text || question.modelAnswer || "Question text unavailable",
      marks: Number(question.marks ?? 0),
      bloomLevel: question.bloomLevel,
      difficulty: question.difficulty,
      co: question.co,
    }))

    return {
      number: groupIndex + 1,
      unit: blueprintGroup.unit || groupQuestions[0]?.unit || `Group ${groupIndex + 1}`,
      type: "compulsory",
      questions: [{
        label: blueprintQuestion?.label ?? `Q.${groupIndex + 1}`,
        marks: subQuestions.reduce((sum, subQuestion) => sum + subQuestion.marks, 0),
        subQuestions,
      }],
      totalMarks: subQuestions.reduce((sum, subQuestion) => sum + subQuestion.marks, 0),
    }
  })

  if (selectedIndex !== selectedQuestions.length) {
    throw new Error("The real question bank does not contain enough records to match the blueprint structure.")
  }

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
