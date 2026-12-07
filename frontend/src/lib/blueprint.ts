import {
  type BloomLevel,
  type Difficulty,
  type Question,
} from "@/lib/question-bank"
import { unitToLogicalIndex } from "@/lib/unit-index"
import {
  findPattern,
  patternValidationErrors,
  type PaperPattern,
  type QuestionGroupType,
  type SubQuestionType,
  PAPER_PATTERNS,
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

export function buildBlueprint(
  patternValue: string,
  totalMarks?: number,
  subjectId?: string,
  questions: Array<Pick<Question, "subjectId" | "subject">> = SEED_QUESTIONS,
): Blueprint {
  console.log("[PAPER MARK DEBUG] buildBlueprint called", { patternValue, totalMarks, subjectId })
  const pattern = findPattern(patternValue)
  console.log("[PAPER MARK DEBUG] findPattern result", { patternValue, pattern: pattern ? { id: pattern.id, value: pattern.value, maximumMarks: pattern.maximumMarks } : null })
  if (!pattern) {
    const fallback: Blueprint = {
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
    fallback.feasibility = checkFeasibility(fallback, questions)
    return fallback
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
  console.log("[PAPER MARK DEBUG] teacherTotalMarks computed", { totalMarks, patternMaxMarks: pattern.maximumMarks, teacherTotalMarks })

  const validationErrors = [
    ...patternValidationErrors(pattern),
    ...validateBlueprint(pattern, questionGroups, teacherTotalMarks),
  ]

  const blueprint: Blueprint = {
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

  console.log("[PAPER MARK DEBUG] Blueprint created", { maximumMarks: blueprint.maximumMarks, totalMarks: blueprint.totalMarks, patternId: blueprint.patternId, questionGroups: blueprint.questionGroups.map(g => ({ unit: g.unit, totalMarks: g.totalMarks, questionMarks: g.questions.map(q => q.marks) })) })

  blueprint.feasibility = checkFeasibility(blueprint, questions)
  return blueprint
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
  questions: Array<Pick<Question, "subjectId" | "subject">>,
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
  questions?: Array<Pick<Question, "subjectId" | "subject">>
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
    questions = SEED_QUESTIONS,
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

  // Feasibility uses the live Question Bank when available, otherwise falls back to the verified seed list.
  blueprint.feasibility = checkFeasibility(blueprint, questions)

  return blueprint
}

const BLUEPRINT_STORAGE_KEY = "paperflow.blueprint.latest"

function blueprintStorageKey(subjectId?: string) {
  return subjectId
    ? `${BLUEPRINT_STORAGE_KEY}.${encodeURIComponent(subjectId)}`
    : BLUEPRINT_STORAGE_KEY
}

export function saveBlueprint(blueprint: Blueprint): void {
  try {
    sessionStorage.setItem(blueprintStorageKey(blueprint.subjectId), JSON.stringify(blueprint))
  } catch {
    // storage unavailable
  }
}

export function loadBlueprint(subjectId?: string): Blueprint | null {
  try {
    const raw = sessionStorage.getItem(blueprintStorageKey(subjectId))
    return raw ? (JSON.parse(raw) as Blueprint) : null
  } catch {
    return null
  }
}

export interface ResolveBlueprintOptions {
  subjectId: string
  targetMarks: number
  questions: Array<Pick<Question, "subjectId" | "subject" | "marks" | "unit" | "bloomLevel" | "co" | "type">>
}

function findCompatiblePattern(targetMarks: number): PaperPattern | undefined {
  return PAPER_PATTERNS.find((p) => p.maximumMarks === targetMarks)
}

function buildSystemBlueprint(
  subjectId: string,
  targetMarks: number,
  subjectQuestions: Array<Pick<Question, "subjectId" | "subject" | "marks" | "unit" | "bloomLevel" | "co" | "type">>
): Blueprint {
  const pattern = findCompatiblePattern(targetMarks)
  if (pattern) {
    return buildBlueprint(pattern.value, targetMarks, subjectId, subjectQuestions)
  }

  const validQuestions = subjectQuestions.filter((q) => Number(q.marks ?? 0) > 0)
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

  const questionGroups: BlueprintQuestionGroup[] = Array.from({ length: groupsNeeded }, (_, i) => {
    const subQLabels = ["a", "b"].slice(0, Math.max(1, Math.ceil(marksPerQuestion / 7)))
    const subQMarks = Math.ceil(marksPerQuestion / subQLabels.length)
    return {
      number: i + 1,
      unit: validQuestions[i]?.unit || `Unit ${i + 1}`,
      type: "compulsory" as QuestionGroupType,
      questions: [{
        label: `Q.${i + 1}`,
        marks: subQLabels.length * subQMarks,
        subQuestions: subQLabels.map((label) => ({
          label,
          marks: subQMarks,
          type: "compulsory" as SubQuestionType,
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

export function resolveGenerationBlueprint({
  subjectId,
  targetMarks,
  questions,
}: ResolveBlueprintOptions): Blueprint {
  const persisted = loadBlueprint(subjectId)
  const subjectQuestions = questions.filter(
    (q) => q.subjectId === subjectId || q.subject === subjectId
  )

  if (
    persisted &&
    persisted.locked &&
    persisted.subjectId === subjectId &&
    persisted.totalMarks === targetMarks &&
    persisted.lockedPatternValue === persisted.patternId &&
    persisted.lockedTotalMarks === persisted.totalMarks
  ) {
    return persisted
  }

  // Fall back to system-generated blueprint (no longer requires locked blueprint)
  return buildSystemBlueprint(subjectId, targetMarks, subjectQuestions)
}

export function patternTotalMarksFromBlueprint(blueprint: Blueprint): number {
  return blueprint.questionGroups.reduce((sum, g) => sum + g.totalMarks, 0)
}

/**
 * Validates that the current question pool can satisfy the blueprint.
 * Returns { ok: boolean, errors: string[] }.
 */
export function validateGenerationReadiness(
  blueprint: Blueprint,
  questions: Array<{ unit?: string; bloomLevel?: string; courseOutcome?: string; marks?: number; verificationStatus?: string; extractionStatus?: string }>,
  subjectUnits: string[] = [],
): { ok: boolean; errors: string[] } {
  const errors: string[] = [];

  // Only consider eligible questions
  const eligible = questions.filter(
    q => q.verificationStatus === 'verified' && q.extractionStatus === 'verified'
  );

  // Unit coverage (match by logical index to tolerate "Unit I" vs "I" etc.)
  const unitNeeds: Record<number, { need: number; label: string }> = {};
  for (const group of blueprint.questionGroups) {
    const idx = unitToLogicalIndex(group.unit, subjectUnits);
    if (idx === 0) continue;
    const need = group.questions[0]?.subQuestions.length * group.questions.length; // per set
    if (!unitNeeds[idx]) unitNeeds[idx] = { need: 0, label: group.unit };
    unitNeeds[idx].need += need;
  }
  for (const [idxStr, { need, label }] of Object.entries(unitNeeds)) {
    const idx = Number(idxStr);
    const have = eligible.filter(q => unitToLogicalIndex(q.unit || '', subjectUnits) === idx).length;
    if (have < need) {
      errors.push(`Unit ${label} needs ${need} eligible questions, only ${have} available.`);
    }
  }

  // Bloom distribution if enabled
  if (blueprint.bloomDistributionEnabled && blueprint.bloomDistribution) {
    for (const dist of blueprint.bloomDistribution) {
      const have = eligible.filter(q => q.bloomLevel?.toLowerCase() === dist.bloomLevel.toLowerCase()).length;
      const needMarks = dist.marks;
      // approximate: each question ~7 marks
      const needQ = Math.ceil(needMarks / 7);
      if (have < needQ) {
        errors.push(`Bloom ${dist.bloomLevel} needs ~${needQ} questions (${needMarks} marks), only ${have} available.`);
      }
    }
  }

  // CO distribution if enabled
  if (blueprint.coDistributionEnabled && blueprint.coDistribution) {
    for (const dist of blueprint.coDistribution) {
      const have = eligible.filter(q => q.courseOutcome === dist.coCode).length;
      const needQ = Math.ceil(dist.marks / 7);
      if (have < needQ) {
        errors.push(`CO ${dist.coCode} needs ~${needQ} questions (${dist.marks} marks), only ${have} available.`);
      }
    }
  }

  return { ok: errors.length === 0, errors };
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
