import type { BloomLevel, Difficulty } from "@/lib/question-bank"
import {
  findPattern,
  patternValidationErrors,
  type PaperPattern,
  type QuestionGroupType,
  type SubQuestionType,
} from "@/lib/paper-pattern"

export type { QuestionGroupType, SubQuestionType }

export interface BlueprintSubQuestion {
  label: string
  marks: number
  type: SubQuestionType
  bloomLevel?: BloomLevel
  difficulty?: Difficulty
}

export interface BlueprintQuestion {
  label: string
  marks: number
  subQuestions: BlueprintSubQuestion[]
}

export interface BlueprintQuestionGroup {
  number: number
  unit: string
  type: QuestionGroupType
  questions: BlueprintQuestion[]
  totalMarks: number
}

export interface Blueprint {
  patternId: string
  patternLabel: string
  university: string
  maximumMarks: number
  duration: string
  totalUnits: number
  instructions: string[]
  questionGroups: BlueprintQuestionGroup[]
  totalQuestions: number
  choiceQuestions: number
  validationErrors: string[]
}

const BLOOM_DEFAULTS: BloomLevel[] = ["remember", "understand", "apply", "analyze", "evaluate", "create"]
const DIFFICULTY_DEFAULTS: Difficulty[] = ["easy", "medium", "hard"]

function assignBloom(groupIndex: number, subIndex: number): BloomLevel {
  return BLOOM_DEFAULTS[(groupIndex + subIndex) % BLOOM_DEFAULTS.length]
}

function assignDifficulty(groupIndex: number, subIndex: number): Difficulty {
  return DIFFICULTY_DEFAULTS[(groupIndex + subIndex) % DIFFICULTY_DEFAULTS.length]
}

export function buildBlueprint(patternValue: string): Blueprint {
  const pattern = findPattern(patternValue)
  if (!pattern) {
    return {
      patternId: patternValue,
      patternLabel: "Unknown Pattern",
      university: "",
      maximumMarks: 0,
      duration: "",
      totalUnits: 0,
      instructions: [],
      questionGroups: [],
      totalQuestions: 0,
      choiceQuestions: 0,
      validationErrors: [`Unknown pattern: "${patternValue}".`],
    }
  }

  const questionGroups: BlueprintQuestionGroup[] = pattern.questionGroups.map((group, gi) => {
    const questions: BlueprintQuestion[] = group.questions.map((q) => {
      const subQuestions: BlueprintSubQuestion[] = q.subQuestions.map((sq, si) => ({
        label: sq.label,
        marks: sq.marks,
        type: sq.type,
        bloomLevel: sq.bloomLevel ?? assignBloom(gi, si),
        difficulty: sq.difficulty ?? assignDifficulty(gi, si),
      }))
      return { label: q.label, marks: q.marks, subQuestions }
    })
    return {
      number: group.number,
      unit: group.unit,
      type: group.type,
      questions,
      totalMarks: questions[0]!.marks,
    }
  })

  const totalQuestions = questionGroups.reduce((sum, group) => {
    return sum + group.questions.reduce((qs, q) => qs + q.subQuestions.length, 0)
  }, 0)

  const choiceQuestions = questionGroups.reduce((sum, group) => {
    if (group.type === "choice") {
      return sum + group.questions.reduce((qs, q) => qs + q.subQuestions.length, 0)
    }
    return sum
  }, 0)

  const validationErrors = [
    ...patternValidationErrors(pattern),
    ...validateBlueprint(pattern, questionGroups),
  ]

  return {
    patternId: pattern.id,
    patternLabel: pattern.label,
    university: pattern.university,
    maximumMarks: pattern.maximumMarks,
    duration: pattern.duration,
    totalUnits: pattern.totalUnits,
    instructions: pattern.instructions,
    questionGroups,
    totalQuestions,
    choiceQuestions,
    validationErrors,
  }
}

function validateBlueprint(
  pattern: PaperPattern,
  groups: BlueprintQuestionGroup[],
): string[] {
  const errors: string[] = []
  if (groups.length !== pattern.questionGroups.length) {
    errors.push(
      `Blueprint has ${groups.length} question groups but pattern defines ${pattern.questionGroups.length}.`,
    )
  }
  const totalMarks = groups.reduce((sum, g) => sum + g.totalMarks, 0)
  if (totalMarks !== pattern.maximumMarks) {
    errors.push(
      `Blueprint total marks (${totalMarks}) does not equal pattern maximum (${pattern.maximumMarks}).`,
    )
  }
  for (const group of groups) {
    if (group.type === "choice" && group.questions.length !== 2) {
      errors.push(
        `Question group ${group.number} should have exactly 2 options for OR choice.`,
      )
    }
  }
  return errors
}

const BLUEPRINT_STORAGE_KEY = "paperflow.blueprint.latest"

export function saveBlueprint(blueprint: Blueprint): void {
  try {
    sessionStorage.setItem(BLUEPRINT_STORAGE_KEY, JSON.stringify(blueprint))
  } catch {
    // storage unavailable
  }
}

export function loadBlueprint(): Blueprint | null {
  try {
    const raw = sessionStorage.getItem(BLUEPRINT_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Blueprint) : null
  } catch {
    return null
  }
}

export function patternTotalMarksFromBlueprint(blueprint: Blueprint): number {
  return blueprint.questionGroups.reduce((sum, g) => sum + g.totalMarks, 0)
}

export function blueprintGroupUnitLabel(group: BlueprintQuestionGroup): string {
  return group.unit
}

export function blueprintGroupAttemptRule(group: BlueprintQuestionGroup): string {
  if (group.type === "choice") {
    return `Attempt EITHER Question 1 OR Question 2`
  }
  return "Compulsory"
}

export function subQuestionMarksLabel(marks: number): string {
  return `${marks} ${marks === 1 ? "mark" : "marks"}`
}

export function dominantLevel(mix: Record<BloomLevel, number>): BloomLevel {
  let best: BloomLevel = "remember"
  for (const [level, percent] of Object.entries(mix) as [BloomLevel, number][]) {
    if (percent > mix[best]) best = level
  }
  return best
}

export function dominantDifficulty(mix: Record<Difficulty, number>): Difficulty {
  let best: Difficulty = "easy"
  for (const [difficulty, percent] of Object.entries(mix) as [Difficulty, number][]) {
    if (percent > mix[best]) best = difficulty
  }
  return best
}
