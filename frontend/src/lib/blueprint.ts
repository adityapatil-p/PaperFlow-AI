import {
  type BloomLevel,
  type Difficulty,
} from "@/lib/question-bank"
import {
  findPattern,
  patternValidationErrors,
  type PaperPattern,
  type QuestionGroupType,
  type SubQuestionType,
} from "@/lib/paper-pattern"

export type { QuestionGroupType, SubQuestionType }
export type { BloomLevel } from "@/lib/question-bank"
export { BLOOM_LEVEL_OPTIONS } from "@/lib/question-bank"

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

// ===== New Blueprint Engine Types =====

export type QuestionType = 
  | "mcq"
  | "very-short-answer"
  | "short-answer"
  | "long-answer"
  | "descriptive"
  | "case-study"

export interface BlueprintSection {
  id: string
  label: string
  questionType: QuestionType
  questionCount: number
  marksPerQuestion: number
  totalMarks: number
}

export interface UnitDistribution {
  unitId: string
  unitLabel: string
  marks: number
}

export interface BloomDistribution {
  bloomLevel: BloomLevel
  marks: number
}

export interface CoDistribution {
  coCode: string
  coDescription: string
  marks: number
}

export interface FeasibilityItem {
  requirement: string
  required: number
  available: number
  status: "ok" | "warning" | "insufficient"
}

export interface BlueprintFeasibility {
  items: FeasibilityItem[]
  overall: "ok" | "warning" | "insufficient"
  message: string
}

export interface Blueprint {
  patternId: string
  patternLabel: string
  university: string
  maximumMarks: number
  /** Teacher-selected total marks for this paper (the primary constraint) */
  totalMarks: number
  duration: string
  totalUnits: number
  instructions: string[]
  questionGroups: BlueprintQuestionGroup[]
  totalQuestions: number
  choiceQuestions: number
  validationErrors: string[]
  /** Canonical subject ID this blueprint belongs to */
  subjectId?: string
  /** Whether the blueprint is locked for paper generation */
  locked?: boolean
  /** The pattern value used when blueprint was locked, for validation */
  lockedPatternValue?: string
  /** The total marks when blueprint was locked, for validation */
  lockedTotalMarks?: number
  // ===== New fields for teacher-defined blueprint =====
  /** Teacher-defined sections (paper structure) */
  sections?: BlueprintSection[]
  /** Unit-wise marks distribution */
  unitDistribution?: UnitDistribution[]
  /** Bloom-level marks distribution */
  bloomDistribution?: BloomDistribution[]
  /** Course Outcome marks distribution */
  coDistribution?: CoDistribution[]
  /** Feasibility check against Question Bank */
  feasibility?: BlueprintFeasibility
  /** Whether teacher has enabled unit distribution */
  unitDistributionEnabled?: boolean
  /** Whether teacher has enabled bloom distribution */
  bloomDistributionEnabled?: boolean
  /** Whether teacher has enabled CO distribution */
  coDistributionEnabled?: boolean
}

const BLOOM_DEFAULTS: BloomLevel[] = ["remember", "understand", "apply", "analyze", "evaluate", "create"]
const DIFFICULTY_DEFAULTS: Difficulty[] = ["easy", "medium", "hard"]

function assignBloom(groupIndex: number, subIndex: number): BloomLevel {
  return BLOOM_DEFAULTS[(groupIndex + subIndex) % BLOOM_DEFAULTS.length]
}

function assignDifficulty(groupIndex: number, subIndex: number): Difficulty {
  return DIFFICULTY_DEFAULTS[(groupIndex + subIndex) % DIFFICULTY_DEFAULTS.length]
}

export function buildBlueprint(patternValue: string, totalMarks?: number, subjectId?: string): Blueprint {
  const pattern = findPattern(patternValue)
  if (!pattern) {
    return {
      patternId: patternValue,
      patternLabel: "Unknown Pattern",
      university: "",
      maximumMarks: 0,
      totalMarks: totalMarks ?? 0,
      duration: "",
      totalUnits: 0,
      instructions: [],
      questionGroups: [],
      totalQuestions: 0,
      choiceQuestions: 0,
      validationErrors: [`Unknown pattern: "${patternValue}".`],
      subjectId,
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

  const teacherTotalMarks = totalMarks ?? pattern.maximumMarks

  const validationErrors = [
    ...patternValidationErrors(pattern),
    ...validateBlueprint(pattern, questionGroups, teacherTotalMarks),
  ]

  return {
    patternId: pattern.id,
    patternLabel: pattern.label,
    university: pattern.university,
    maximumMarks: pattern.maximumMarks,
    totalMarks: teacherTotalMarks,
    duration: pattern.duration,
    totalUnits: pattern.totalUnits,
    instructions: pattern.instructions,
    questionGroups,
    totalQuestions,
    choiceQuestions,
    validationErrors,
    subjectId,
  }
}

function validateBlueprint(
  pattern: PaperPattern,
  groups: BlueprintQuestionGroup[],
  teacherTotalMarks: number,
): string[] {
  const errors: string[] = []
  if (groups.length !== pattern.questionGroups.length) {
    errors.push(
      `Blueprint has ${groups.length} question groups but pattern defines ${pattern.questionGroups.length}.`,
    )
  }
  const allocatedMarks = groups.reduce((sum, g) => sum + g.totalMarks, 0)
  if (teacherTotalMarks > 0 && allocatedMarks !== teacherTotalMarks) {
    errors.push(
      `Question marks total (${allocatedMarks}) does not equal selected total marks (${teacherTotalMarks}).`,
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

// ===== New Validation Functions for Teacher-Defined Blueprint =====

export function calculateSectionTotals(sections: BlueprintSection[]): number {
  return sections.reduce((sum, s) => sum + s.totalMarks, 0)
}

export function validateSections(sections: BlueprintSection[], totalMarks: number): string[] {
  const errors: string[] = []
  if (sections.length === 0) {
    errors.push("At least one section is required.")
    return errors
  }
  for (const section of sections) {
    if (section.questionCount <= 0) {
      errors.push(`Section "${section.label}": question count must be greater than 0.`)
    }
    if (section.marksPerQuestion <= 0) {
      errors.push(`Section "${section.label}": marks per question must be greater than 0.`)
    }
    const expectedTotal = section.questionCount * section.marksPerQuestion
    if (section.totalMarks !== expectedTotal) {
      errors.push(`Section "${section.label}": total marks (${section.totalMarks}) does not match questionCount × marksPerQuestion (${expectedTotal}).`)
    }
  }
  const sectionsTotal = calculateSectionTotals(sections)
  if (sectionsTotal !== totalMarks) {
    errors.push(`Sections total (${sectionsTotal}) does not equal paper total marks (${totalMarks}).`)
  }
  return errors
}

export function validateUnitDistribution(
  distribution: UnitDistribution[],
  totalMarks: number,
  enabled: boolean,
): string[] {
  if (!enabled) return []
  const errors: string[] = []
  if (distribution.length === 0) {
    errors.push("Unit distribution is enabled but no units have been assigned marks.")
    return errors
  }
  const sum = distribution.reduce((s, d) => s + d.marks, 0)
  if (sum !== totalMarks) {
    errors.push(`Unit distribution total (${sum}) does not equal paper total marks (${totalMarks}).`)
  }
  for (const d of distribution) {
    if (d.marks < 0) {
      errors.push(`Unit "${d.unitLabel}": marks cannot be negative.`)
    }
  }
  return errors
}

export function validateBloomDistribution(
  distribution: BloomDistribution[],
  totalMarks: number,
  enabled: boolean,
): string[] {
  if (!enabled) return []
  const errors: string[] = []
  if (distribution.length === 0) {
    errors.push("Bloom distribution is enabled but no levels have been assigned marks.")
    return errors
  }
  const sum = distribution.reduce((s, d) => s + d.marks, 0)
  if (sum !== totalMarks) {
    errors.push(`Bloom distribution total (${sum}) does not equal paper total marks (${totalMarks}).`)
  }
  for (const d of distribution) {
    if (d.marks < 0) {
      errors.push(`Bloom level "${d.bloomLevel}": marks cannot be negative.`)
    }
  }
  return errors
}

export function validateCoDistribution(
  distribution: CoDistribution[],
  totalMarks: number,
  enabled: boolean,
): string[] {
  if (!enabled) return []
  const errors: string[] = []
  if (distribution.length === 0) {
    errors.push("Course Outcome distribution is enabled but no COs have been assigned marks.")
    return errors
  }
  const sum = distribution.reduce((s, d) => s + d.marks, 0)
  if (sum !== totalMarks) {
    errors.push(`CO distribution total (${sum}) does not equal paper total marks (${totalMarks}).`)
  }
  for (const d of distribution) {
    if (d.marks < 0) {
      errors.push(`CO "${d.coCode}": marks cannot be negative.`)
    }
  }
  return errors
}

// ===== Feasibility Checking =====

import { getSubjectById } from "@/lib/academic-subjects"
import { SEED_QUESTIONS } from "@/lib/question-bank"

export function checkFeasibility(
  blueprint: Blueprint,
  questions: typeof SEED_QUESTIONS,
): BlueprintFeasibility {
  const subjectId = blueprint.subjectId
  const subject = subjectId ? getSubjectById(subjectId) : undefined
  const items: FeasibilityItem[] = []

  // If no questions at all, return pending
  if (questions.length === 0) {
    return {
      items: [],
      overall: "warning",
      message: "Question Bank feasibility is pending because no questions are currently available for this subject.",
    }
  }

  // Filter questions for this subject
  const subjectQuestions = questions.filter(
    (q) => q.subjectId === subjectId || q.subject === subjectId,
  )

  if (subjectQuestions.length === 0) {
    return {
      items: [],
      overall: "warning",
      message: `No questions found in Question Bank for subject "${subject?.name ?? subjectId}".`,
    }
  }

  // Determine required question count from blueprint structure
  let requiredOverall = 0
  if (blueprint.sections && blueprint.sections.length > 0) {
    requiredOverall = blueprint.sections.reduce((sum, s) => sum + s.questionCount, 0)
  } else {
    // Fallback to pattern-derived total questions
    requiredOverall = blueprint.totalQuestions ?? 0
  }

  // Overall feasibility item
  items.push({
    requirement: `Overall questions required (from blueprint)`,
    required: requiredOverall,
    available: subjectQuestions.length,
    status: subjectQuestions.length >= requiredOverall ? "ok" : "insufficient",
  })

  // If any distribution constraints are enabled, note that per-dimension mapping is not yet supported
  const anyDistEnabled = blueprint.unitDistributionEnabled || blueprint.bloomDistributionEnabled || blueprint.coDistributionEnabled
  if (anyDistEnabled) {
    items.push({
      requirement: "Per-dimension feasibility (Unit / Bloom / CO)",
      required: 0,
      available: 0,
      status: "warning",
    })
  }

  // Overall status
  const hasInsufficient = items.some((i) => i.status === "insufficient")
  const overall = hasInsufficient ? "insufficient" : items.some((i) => i.status === "warning") ? "warning" : "ok"
  const message = hasInsufficient
    ? "Some blueprint requirements cannot be satisfied with current Question Bank."
    : anyDistEnabled
    ? "Overall question count feasible. Per-dimension feasibility requires Section×Unit×Bloom×CO mapping (future phase)."
    : "Overall question count feasible."

  return { items, overall, message }
}

// ===== Teacher Blueprint Builder =====

export function buildTeacherBlueprint(params: {
  subjectId: string
  totalMarks: number
  sections: BlueprintSection[]
  unitDistribution?: UnitDistribution[]
  bloomDistribution?: BloomDistribution[]
  coDistribution?: CoDistribution[]
  unitDistributionEnabled?: boolean
  bloomDistributionEnabled?: boolean
  coDistributionEnabled?: boolean
  patternId?: string
  patternLabel?: string
  university?: string
  duration?: string
  instructions?: string[]
}): Blueprint {
  const {
    subjectId,
    totalMarks,
    sections,
    unitDistribution = [],
    bloomDistribution = [],
    coDistribution = [],
    unitDistributionEnabled = false,
    bloomDistributionEnabled = false,
    coDistributionEnabled = false,
    patternId = "custom",
    patternLabel = "Custom Blueprint",
    university = "",
    duration = "3 Hours",
    instructions = [],
  } = params

  const subject = getSubjectById(subjectId)
  const totalUnits = subject?.units.length ?? 0

  // Validate
  const validationErrors = [
    ...validateSections(sections, totalMarks),
    ...validateUnitDistribution(unitDistribution, totalMarks, unitDistributionEnabled),
    ...validateBloomDistribution(bloomDistribution, totalMarks, bloomDistributionEnabled),
    ...validateCoDistribution(coDistribution, totalMarks, coDistributionEnabled),
  ]

  // Build a minimal questionGroups from sections for backward compatibility
  const questionGroups: BlueprintQuestionGroup[] = sections.map((section, idx) => ({
    number: idx + 1,
    unit: subject?.units[idx] ?? `Section ${idx + 1}`,
    type: "compulsory" as QuestionGroupType,
    questions: [
      {
        label: `Q${idx + 1}`,
        marks: section.totalMarks,
        subQuestions: Array.from({ length: section.questionCount }, (_, i) => ({
          label: `${String.fromCharCode(97 + i)}`,
          marks: section.marksPerQuestion,
          type: "compulsory" as SubQuestionType,
        })),
      },
    ],
    totalMarks: section.totalMarks,
  }))

  const totalQuestions = sections.reduce((sum, s) => sum + s.questionCount, 0)
  const choiceQuestions = 0

  const blueprint: Blueprint = {
    patternId,
    patternLabel,
    university,
    maximumMarks: totalMarks,
    totalMarks,
    duration,
    totalUnits,
    instructions,
    questionGroups,
    totalQuestions,
    choiceQuestions,
    validationErrors,
    subjectId,
    sections,
    unitDistribution,
    bloomDistribution,
    coDistribution,
    unitDistributionEnabled,
    bloomDistributionEnabled,
    coDistributionEnabled,
  }

  // Feasibility
  blueprint.feasibility = checkFeasibility(blueprint, SEED_QUESTIONS)

  return blueprint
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

/**
 * Validates that the teacher-selected total marks is a positive integer.
 * Returns an error message string, or empty string if valid.
 */
export function validateTotalMarks(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return "Please enter the total marks."
  const num = Number(trimmed)
  if (!Number.isFinite(num) || num <= 0) return "Enter a valid total marks value greater than 0."
  if (!Number.isInteger(num)) return "Total marks must be a whole number."
  return ""
}

/** Common preset total marks options for the selector. */
export const TOTAL_MARKS_PRESETS: number[] = [15, 20, 25, 30, 35, 40, 50, 60, 70, 100]
