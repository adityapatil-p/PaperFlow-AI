import type { BloomLevel, Difficulty } from "@/lib/question-bank"

export type QuestionGroupType = "compulsory" | "choice"
export type SubQuestionType = "compulsory" | "choice"

export interface SubQuestionConfig {
  label: string
  marks: number
  type: SubQuestionType
  bloomLevel?: BloomLevel
  difficulty?: Difficulty
}

export interface PatternQuestionConfig {
  label: string
  marks: number
  subQuestions: SubQuestionConfig[]
}

export interface QuestionGroupConfig {
  number: number
  unit: string
  questions: PatternQuestionConfig[]
  type: QuestionGroupType
}

export interface PaperPattern {
  id: string
  value: string
  label: string
  university: string
  program: string
  maximumMarks: number
  duration: string
  totalUnits: number
  questionGroups: QuestionGroupConfig[]
  instructions: string[]
}

export interface PaperPatternOption {
  value: string
  label: string
  description: string
  maximumMarks: number
}

function buildSubQuestions(
  labels: string[],
  marksEach: number,
  type: SubQuestionType = "compulsory",
): SubQuestionConfig[] {
  return labels.map((label) => ({
    label,
    marks: marksEach,
    type,
  }))
}

function buildChoiceGroup(
  number: number,
  unit: string,
  subQLabels: string[],
  subQMarks: number,
): QuestionGroupConfig {
  const questions: PatternQuestionConfig[] = [
    { label: `Q.${number}`, marks: subQLabels.length * subQMarks, subQuestions: buildSubQuestions(subQLabels, subQMarks) },
    { label: `Q.${number}`, marks: subQLabels.length * subQMarks, subQuestions: buildSubQuestions(subQLabels, subQMarks) },
  ]
  return { number, unit, questions, type: "choice" }
}

const RTMNU_BTECH_70: PaperPattern = {
  id: "rtmnu-btech-70",
  value: "rtmnu-btech-70",
  label: "Standard 70-Mark Structure",
  university: "Rashtrasant Tukadoji Maharaj Nagpur University",
  program: "B.Tech",
  maximumMarks: 70,
  duration: "3 Hours",
  totalUnits: 5,
  instructions: [
    "Attempt all question groups.",
    "In each group, attempt EITHER Question 1 OR Question 2.",
    "Each sub-question carries the marks indicated.",
    "Figures to the right indicate full marks.",
    "Draw neat and labelled diagrams wherever necessary.",
  ],
  questionGroups: [
    buildChoiceGroup(1, "Unit I", ["a", "b"], 7),
    buildChoiceGroup(2, "Unit II", ["a", "b"], 7),
    buildChoiceGroup(3, "Unit III", ["a", "b"], 7),
    buildChoiceGroup(4, "Unit IV", ["a", "b"], 7),
    buildChoiceGroup(5, "Unit V", ["a", "b"], 7),
  ],
}

const RTMNU_BTECH_35: PaperPattern = {
  id: "rtmnu-btech-35",
  value: "rtmnu-btech-35",
  label: "Standard 35-Mark Structure",
  university: "Rashtrasant Tukadoji Maharaj Nagpur University",
  program: "B.Tech",
  maximumMarks: 35,
  duration: "1.5 Hours",
  totalUnits: 5,
  instructions: [
    "Attempt all question groups.",
    "In each group, attempt EITHER Question 1 OR Question 2.",
    "Each sub-question carries the marks indicated.",
    "Figures to the right indicate full marks.",
    "Draw neat and labelled diagrams wherever necessary.",
  ],
  questionGroups: [
    { number: 1, unit: "Unit I", type: "choice", questions: [
      { label: "Q.1", marks: 8, subQuestions: buildSubQuestions(["a", "b"], 4) },
      { label: "Q.1", marks: 8, subQuestions: buildSubQuestions(["a", "b"], 4) },
    ]},
    { number: 2, unit: "Unit II", type: "choice", questions: [
      { label: "Q.2", marks: 7, subQuestions: buildSubQuestions(["a", "b", "c", "d", "e", "f", "g"], 1) },
      { label: "Q.2", marks: 7, subQuestions: buildSubQuestions(["a", "b", "c", "d", "e", "f", "g"], 1) },
    ]},
    { number: 3, unit: "Unit III", type: "choice", questions: [
      { label: "Q.3", marks: 7, subQuestions: buildSubQuestions(["a", "b", "c", "d", "e", "f", "g"], 1) },
      { label: "Q.3", marks: 7, subQuestions: buildSubQuestions(["a", "b", "c", "d", "e", "f", "g"], 1) },
    ]},
    { number: 4, unit: "Unit IV", type: "choice", questions: [
      { label: "Q.4", marks: 7, subQuestions: buildSubQuestions(["a", "b", "c", "d", "e", "f", "g"], 1) },
      { label: "Q.4", marks: 7, subQuestions: buildSubQuestions(["a", "b", "c", "d", "e", "f", "g"], 1) },
    ]},
    { number: 5, unit: "Unit V", type: "choice", questions: [
      { label: "Q.5", marks: 6, subQuestions: buildSubQuestions(["a", "b"], 3) },
      { label: "Q.5", marks: 6, subQuestions: buildSubQuestions(["a", "b"], 3) },
    ]},
  ],
}

const RTMNU_BTECH_50: PaperPattern = {
  id: "rtmnu-btech-50",
  value: "rtmnu-btech-50",
  label: "Standard 50-Mark Structure",
  university: "Rashtrasant Tukadoji Maharaj Nagpur University",
  program: "B.Tech",
  maximumMarks: 50,
  duration: "2 Hours",
  totalUnits: 5,
  instructions: [
    "Attempt all question groups.",
    "In each group, attempt EITHER Question 1 OR Question 2.",
    "Each sub-question carries the marks indicated.",
    "Figures to the right indicate full marks.",
    "Draw neat and labelled diagrams wherever necessary.",
  ],
  questionGroups: [
    buildChoiceGroup(1, "Unit I", ["a", "b"], 5),
    buildChoiceGroup(2, "Unit II", ["a", "b"], 5),
    buildChoiceGroup(3, "Unit III", ["a", "b"], 5),
    buildChoiceGroup(4, "Unit IV", ["a", "b"], 5),
    buildChoiceGroup(5, "Unit V", ["a", "b"], 5),
  ],
}

export const PAPER_PATTERNS: PaperPattern[] = [RTMNU_BTECH_70, RTMNU_BTECH_50, RTMNU_BTECH_35]

export const PAPER_PATTERN_OPTIONS: PaperPatternOption[] = PAPER_PATTERNS.map((pattern) => ({
  value: pattern.value,
  label: pattern.label,
  description: `${pattern.university} · ${pattern.maximumMarks} Marks · ${pattern.duration}`,
  maximumMarks: pattern.maximumMarks,
}))

export function findPattern(value: string): PaperPattern | undefined {
  return PAPER_PATTERNS.find((pattern) => pattern.value === value)
}

export function findCompatiblePattern(totalMarks: number): PaperPattern | undefined {
  return PAPER_PATTERNS.find((pattern) => pattern.maximumMarks === totalMarks)
}

export function hasCompatiblePattern(totalMarks: number): boolean {
  return PAPER_PATTERNS.some((pattern) => pattern.maximumMarks === totalMarks)
}

export function groupMarks(group: QuestionGroupConfig): number {
  return group.questions.reduce((sum, q) => sum + q.marks, 0)
}

export function groupSubQuestionCount(group: QuestionGroupConfig): number {
  const first = group.questions[0]
  return first ? first.subQuestions.length : 0
}

export function patternTotalMarks(pattern: PaperPattern): number {
  return pattern.questionGroups.reduce((sum, group) => {
    if (group.type === "choice") {
      return sum + group.questions[0]!.marks
    }
    return sum + groupMarks(group)
  }, 0)
}

export function patternValidationErrors(pattern: PaperPattern): string[] {
  const errors: string[] = []
  const total = patternTotalMarks(pattern)
  if (total !== pattern.maximumMarks) {
    errors.push(
      `Pattern total marks (${total}) does not match declared maximum marks (${pattern.maximumMarks}).`,
    )
  }
  for (const group of pattern.questionGroups) {
    if (group.type === "choice" && group.questions.length !== 2) {
      errors.push(
        `Question group ${group.number} is marked as choice but does not have exactly 2 questions.`,
      )
    }
    const marksSet = new Set(group.questions.map((q) => q.marks))
    if (marksSet.size > 1) {
      errors.push(
        `Question group ${group.number} has inconsistent marks across options: ${[...marksSet].join(", ")}.`,
      )
    }
    const subQCounts = new Set(group.questions.map((q) => q.subQuestions.length))
    if (subQCounts.size > 1) {
      errors.push(
        `Question group ${group.number} has inconsistent sub-question counts across options.`,
      )
    }
    for (const question of group.questions) {
      const qTotal = question.subQuestions.reduce((s, sq) => s + sq.marks, 0)
      if (qTotal !== question.marks) {
        errors.push(
          `Question "${question.label}" in group ${group.number}: sub-question marks (${qTotal}) do not equal declared question marks (${question.marks}).`,
        )
      }
    }
  }
  return errors
}
