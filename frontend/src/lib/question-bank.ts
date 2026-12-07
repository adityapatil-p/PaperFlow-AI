import {
  ALL_SUBJECTS,
  type AcademicSubject,
  getSubjectById as getAcademicSubjectById,
} from "@/lib/academic-subjects"
import type { ApiQuestion, ApiQuestionInput } from "@/lib/api"

// Re-export academic-subjects types for convenience
export type { AcademicSubject, SubjectCategory } from "@/lib/academic-subjects"
export {
  ALL_SUBJECTS,
  EXISTING_SUBJECT_IDS,
  isExistingSubject,
  getSubjectById,
  getSubjectsForSemester,
  getSemestersForYear,
  getSubjectOptions as getAcademicSubjectOptions,
  AVAILABLE_YEARS,
  getSemesterOptions,
  SUBJECT_CATEGORY_LABELS,
  CSE_SCHEME,
  getCourseOutcomes,
} from "@/lib/academic-subjects"

export type BloomLevel =
  | "remember"
  | "understand"
  | "apply"
  | "analyze"
  | "evaluate"
  | "create"

export type Difficulty = "easy" | "medium" | "hard"

export type QuestionType =
  | "mcq"
  | "short-answer"
  | "long-answer"
  | "true-false"
  | "fill-blank"
  | "numerical"

export type QuestionStatus = "draft" | "ready" | "archived"

export type VerificationStatus = "verified" | "pending" | "needs-review"

export type ExtractionStatus = "verified" | "pending" | "unavailable"

export type InstitutionType = "University" | "College" | "Institute"

export type ExamType =
  | "University Examination"
  | "MST"
  | "PUT"
  | "Internal Examination"

export type Session = "Winter" | "Summer" | string

export interface PaperSource {
  id: string
  institution: string
  institutionType: InstitutionType
  university?: string
  subject: string
  /** Canonical subject ID reference */
  subjectId?: string
  courseCode?: string
  semester: number
  examType: ExamType
  session?: Session
  year: number
  sourceUrl?: string
  verified: boolean
}

export interface UsageEntry {
  id: string
  paper: string
  date: string
}

export interface EditEntry {
  id: string
  action: string
  date: string
}

export interface Question {
  id: string
  text: string
  modelAnswer: string
  subject: string
  /** Canonical subject ID reference */
  subjectId?: string
  unit: string
  bloomLevel: BloomLevel
  difficulty: Difficulty
  marks: number
  type: QuestionType
  status: QuestionStatus
  verificationStatus: VerificationStatus
  co: string
  keywords: string[]
  source: string
  paperSource?: PaperSource
  /** Source paper ID for provenance */
  sourcePaperId?: string
  /** Source institution for provenance */
  sourceInstitution?: string
  /** Source exam type for provenance */
  sourceExamType?: ExamType
  /** Source session for provenance */
  sourceSession?: Session
  /** Source year for provenance */
  sourceYear?: number
  /** Topic within the unit */
  topic?: string
  /** Extraction status from source PDF */
  extractionStatus?: ExtractionStatus
  /** Source page number in the PDF */
  sourcePage?: number
  /** Question number in the source paper */
  questionNumber?: string
  createdAt: string
  updatedAt: string
  usageCount: number
  teacherNotes: string
  usageHistory: UsageEntry[]
  recentEdits: EditEntry[]
}

const API_BLOOM_LEVELS: Record<BloomLevel, NonNullable<ApiQuestionInput["bloomLevel"]>> = {
  remember: "Remember",
  understand: "Understand",
  apply: "Apply",
  analyze: "Analyze",
  evaluate: "Evaluate",
  create: "Create",
}

const API_QUESTION_TYPES: Record<QuestionType, NonNullable<ApiQuestionInput["questionType"]>> = {
  mcq: "MCQ",
  "short-answer": "Short Answer",
  "long-answer": "Long Answer",
  "true-false": "True / False",
  "fill-blank": "Fill in the Blank",
  numerical: "Numerical",
}

export function questionToApiInput(question: Question, subjectId: string): ApiQuestionInput {
  return {
    questionText: question.text,
    modelAnswer: question.modelAnswer,
    subjectId,
    marks: question.marks,
    difficulty: question.difficulty,
    unit: question.unit,
    topic: question.topic,
    bloomLevel: API_BLOOM_LEVELS[question.bloomLevel],
    courseOutcome: question.co || "Unmapped",
    questionType: API_QUESTION_TYPES[question.type],
    keywords: question.keywords,
    questionNumber: question.questionNumber,
    sourcePaperId: question.sourcePaperId ?? null,
    sourceInstitution: question.sourceInstitution ?? (question.source !== "Source paper" ? question.source : ""),
    sourceExamType: question.sourceExamType,
    sourceSession: question.sourceSession,
    sourceYear: question.sourceYear ?? null,
    sourcePage: question.sourcePage ? String(question.sourcePage) : "",
    extractionStatus:
      question.extractionStatus === "verified"
        ? "Verified"
        : question.extractionStatus === "pending"
          ? "Extracted"
          : "Manual",
    reviewStatus:
      question.status === "ready"
        ? "Approved"
        : question.status === "archived"
          ? "Rejected"
          : "Pending",
  }
}

export interface SourceFiltersState {
  institution: string
  examType: string
  session: string
  year: string
}

export const EMPTY_SOURCE_FILTERS: SourceFiltersState = {
  institution: "",
  examType: "",
  session: "",
  year: "",
}

export interface QuestionFiltersState {
  search: string
  subject: string
  unit: string
  bloomLevel: string
  difficulty: string
  type: string
  status: string
  verificationStatus: string
  extractionStatus: string
}

export const EMPTY_FILTERS: QuestionFiltersState = {
  search: "",
  subject: "",
  unit: "",
  bloomLevel: "",
  difficulty: "",
  type: "",
  status: "",
  verificationStatus: "",
  extractionStatus: "",
}

export interface SubjectOption {
  value: string
  label: string
  units: string[]
}

/**
 * Backward-compatible SUBJECTS array derived from the centralized academic-subjects data.
 * This preserves the exact same shape and values as the original inline definition.
 */
export const SUBJECTS: SubjectOption[] = ALL_SUBJECTS.map(
  (subject: AcademicSubject) => ({
    value: subject.id,
    label: subject.name,
    units: subject.units,
  }),
)

export const SUBJECT_OPTIONS = SUBJECTS.map((subject) => ({
  value: subject.value,
  label: subject.label,
}))

export function getUnitsForSubject(subjectValue: string): string[] {
  return SUBJECTS.find((subject) => subject.value === subjectValue)?.units ?? []
}

export function subjectLabel(value: string) {
  return SUBJECTS.find((subject) => subject.value === value)?.label ?? value
}

export const BLOOM_LEVEL_OPTIONS = [
  { value: "remember", label: "Remember" },
  { value: "understand", label: "Understand" },
  { value: "apply", label: "Apply" },
  { value: "analyze", label: "Analyze" },
  { value: "evaluate", label: "Evaluate" },
  { value: "create", label: "Create" },
]

export function bloomLevelLabel(value: string) {
  return BLOOM_LEVEL_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export const BLOOM_TONE: Record<BloomLevel, string> = {
  remember: "bg-sky-500/10 text-sky-600",
  understand: "bg-blue-500/10 text-blue-600",
  apply: "bg-success/10 text-success",
  analyze: "bg-warning/10 text-warning",
  evaluate: "bg-primary/10 text-primary",
  create: "bg-pink-500/10 text-pink-600",
}

export const DIFFICULTY_OPTIONS = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
]

export function difficultyLabel(value: string) {
  return DIFFICULTY_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export const DIFFICULTY_TONE: Record<Difficulty, string> = {
  easy: "bg-success/10 text-success",
  medium: "bg-warning/10 text-warning",
  hard: "bg-destructive/10 text-destructive",
}

export const QUESTION_TYPE_OPTIONS = [
  { value: "mcq", label: "MCQ" },
  { value: "short-answer", label: "Short Answer" },
  { value: "long-answer", label: "Long Answer" },
  { value: "true-false", label: "True / False" },
  { value: "fill-blank", label: "Fill in the Blank" },
  { value: "numerical", label: "Numerical" },
]

export function questionTypeLabel(value: string) {
  return QUESTION_TYPE_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "ready", label: "Ready" },
  { value: "archived", label: "Archived" },
]

export function statusLabel(value: string) {
  return STATUS_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export const INSTITUTION_TYPE_OPTIONS = [
  { value: "University", label: "University" },
  { value: "College", label: "College" },
  { value: "Institute", label: "Institute" },
]

export function institutionTypeLabel(value: string) {
  return INSTITUTION_TYPE_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export const EXAM_TYPE_OPTIONS = [
  { value: "University Examination", label: "University Examination" },
  { value: "MST", label: "MST" },
  { value: "PUT", label: "PUT" },
  { value: "Internal Examination", label: "Internal Examination" },
]

export function examTypeLabel(value: string) {
  return EXAM_TYPE_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export const SESSION_OPTIONS = [
  { value: "Winter", label: "Winter" },
  { value: "Summer", label: "Summer" },
]

export function sessionLabel(value: string) {
  return SESSION_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export const YEAR_OPTIONS = [
  { value: "2025", label: "2025" },
  { value: "2024", label: "2024" },
  { value: "2023", label: "2023" },
  { value: "2022", label: "2022" },
  { value: "2021", label: "2021" },
  { value: "2020", label: "2020" },
  { value: "2019", label: "2019" },
]

export const VERIFICATION_OPTIONS = [
  { value: "verified", label: "Verified" },
  { value: "pending", label: "Pending" },
  { value: "needs-review", label: "Needs Review" },
]

export function verificationLabel(value: string) {
  return VERIFICATION_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export const VERIFICATION_TONE: Record<VerificationStatus, string> = {
  verified: "bg-success/10 text-success",
  pending: "bg-warning/10 text-warning",
  "needs-review": "bg-destructive/10 text-destructive",
}

export const EXTRACTION_STATUS_OPTIONS = [
  { value: "verified", label: "Verified" },
  { value: "pending", label: "Pending" },
  { value: "unavailable", label: "Unavailable" },
]

export const EXTRACTION_STATUS_TONE: Record<ExtractionStatus, string> = {
  verified: "bg-success/10 text-success",
  pending: "bg-warning/10 text-warning",
  unavailable: "bg-muted text-muted-foreground",
}

export function extractionStatusLabel(value: string) {
  return EXTRACTION_STATUS_OPTIONS.find((option) => option.value === value)?.label ?? value
}

/**
 * Get course outcome options for a given subject ID.
 * Uses canonical CO data from academic-subjects.ts.
 */
export function getCOOptions(subjectId: string): { value: string; label: string }[] {
  const subject = getAcademicSubjectById(subjectId)
  if (!subject) return []
  const cos = subject.courseOutcomes ?? subject.syllabus?.courseOutcomes ?? []
  return cos.map((co) => ({ value: co.code, label: `${co.code}: ${co.description.slice(0, 60)}…` }))
}

export function formatDateLabel(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function filterQuestions(questions: Question[], filters: QuestionFiltersState) {
  const search = filters.search.trim().toLowerCase()

  return questions.filter((question) => {
    if (filters.subject && question.subject !== filters.subject) return false
    if (filters.unit && question.unit !== filters.unit) return false
    if (filters.bloomLevel && question.bloomLevel !== filters.bloomLevel) return false
    if (filters.difficulty && question.difficulty !== filters.difficulty) return false
    if (filters.type && question.type !== filters.type) return false
    if (filters.status && question.status !== filters.status) return false
    if (filters.verificationStatus && question.verificationStatus !== filters.verificationStatus) return false
    if (filters.extractionStatus && question.extractionStatus !== filters.extractionStatus) return false
    if (!search) return true

    const haystack = [
      question.text,
      question.modelAnswer,
      subjectLabel(question.subject),
      question.unit,
      question.co,
      question.source,
      question.paperSource?.institution ?? "",
      question.paperSource?.university ?? "",
      question.paperSource?.examType ?? "",
      question.keywords.join(" "),
    ]
      .join(" ")
      .toLowerCase()

    return haystack.includes(search)
  })
}

export function filterQuestionsBySource(
  questions: Question[],
  sourceFilters: SourceFiltersState,
): Question[] {
  return questions.filter((question) => {
    const ps = question.paperSource
    if (sourceFilters.institution && ps?.institution !== sourceFilters.institution) return false
    if (sourceFilters.examType && ps?.examType !== sourceFilters.examType) return false
    if (sourceFilters.session && ps?.session !== sourceFilters.session) return false
    if (sourceFilters.year && String(ps?.year ?? "") !== sourceFilters.year) return false
    return true
  })
}

export function getSourceFilteredQuestions(
  questions: Question[],
  sourceFilters: SourceFiltersState,
  filters: QuestionFiltersState,
): Question[] {
  const afterSource = filterQuestionsBySource(questions, sourceFilters)
  return filterQuestions(afterSource, filters)
}

export function exportQuestionsCsv(questions: Question[]) {
  if (questions.length === 0) return

  const escapeCell = (value: string) => `"${value.replace(/"/g, '""')}"`

  const header = [
    "Question",
    "Model Answer",
    "Subject",
    "Unit",
    "Bloom Level",
    "Difficulty",
    "Marks",
    "Question Type",
    "CO",
    "Keywords",
    "Source",
    "Status",
  ]

  const rows = questions.map((question) =>
    [
      question.text,
      question.modelAnswer,
      subjectLabel(question.subject),
      question.unit,
      bloomLevelLabel(question.bloomLevel),
      difficultyLabel(question.difficulty),
      String(question.marks),
      questionTypeLabel(question.type),
      question.co,
      question.keywords.join("; "),
      question.source,
      statusLabel(question.status),
    ]
      .map(escapeCell)
      .join(","),
  )

  const csv = [header.map(escapeCell).join(","), ...rows].join("\n")
  const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = "question-bank.csv"
  anchor.click()
  URL.revokeObjectURL(url)
}

export const QUESTION_IMPORT_ACCEPT = [".csv", ".xlsx", ".xls", ".pdf", ".docx"]
export const QUESTION_IMPORT_MAX_MB = 25

export function getUniqueInstitutions(questions: Question[]): string[] {
  const set = new Set<string>()
  for (const q of questions) {
    if (q.paperSource?.institution) set.add(q.paperSource.institution)
  }
  return Array.from(set).sort()
}

export function getUniqueExamTypes(questions: Question[]): string[] {
  const set = new Set<string>()
  for (const q of questions) {
    if (q.paperSource?.examType) set.add(q.paperSource.examType)
  }
  return Array.from(set).sort()
}

export function getUniqueSessions(questions: Question[]): string[] {
  const set = new Set<string>()
  for (const q of questions) {
    if (q.paperSource?.session) set.add(q.paperSource.session)
  }
  return Array.from(set).sort()
}

export function getUniqueYears(questions: Question[]): string[] {
  const set = new Set<string>()
  for (const q of questions) {
    if (q.paperSource?.year) set.add(String(q.paperSource.year))
  }
  return Array.from(set).sort().reverse()
}

/**
 * Filter questions by canonical subject ID.
 */
export function filterQuestionsBySubjectId(questions: Question[], subjectId: string): Question[] {
  return questions.filter((q) => q.subjectId === subjectId || q.subject === subjectId)
}

/**
 * Filter questions by source paper ID.
 */
export function filterQuestionsBySourcePaperId(questions: Question[], sourcePaperId: string): Question[] {
  return questions.filter((q) => q.sourcePaperId === sourcePaperId)
}

/**
 * Filter questions by source institution.
 */
export function filterQuestionsBySourceInstitution(questions: Question[], institution: string): Question[] {
  return questions.filter((q) => q.sourceInstitution === institution || q.paperSource?.institution === institution)
}

/**
 * Get unique source paper IDs from questions.
 */
export function getUniqueSourcePaperIds(questions: Question[]): string[] {
  const set = new Set<string>()
  for (const q of questions) {
    if (q.sourcePaperId) set.add(q.sourcePaperId)
  }
  return Array.from(set).sort()
}

/**
 * Get unique source institutions from questions.
 */
export function getUniqueSourceInstitutions(questions: Question[]): string[] {
  const set = new Set<string>()
  for (const q of questions) {
    if (q.sourceInstitution) set.add(q.sourceInstitution)
    else if (q.paperSource?.institution) set.add(q.paperSource.institution)
  }
  return Array.from(set).sort()
}

function isExamType(value: string | undefined): value is ExamType {
  return value !== undefined && [
    "University Examination",
    "MST",
    "PUT",
    "Internal Examination",
  ].includes(value)
}

function mapQuestionType(value: string | undefined): QuestionType {
  const questionTypes: Record<string, QuestionType> = {
    MCQ: "mcq",
    "Short Answer": "short-answer",
    "Long Answer": "long-answer",
    Essay: "long-answer",
    "Problem Solving": "numerical",
    Numerical: "numerical",
    "True / False": "true-false",
    "Fill in the Blank": "fill-blank",
  }
  return value ? questionTypes[value] ?? "short-answer" : "short-answer"
}

export function apiQuestionToQuestion(question: ApiQuestion): Question {
  return {
    id: question._id,
    text: question.questionText,
    modelAnswer: question.modelAnswer ?? "",
    subject: question.subjectId,
    subjectId: question.subjectId,
    unit: question.unit ?? "",
    bloomLevel: question.bloomLevel && question.bloomLevel !== "Unclassified" ? question.bloomLevel.toLowerCase() as Question["bloomLevel"] : "understand",
    difficulty: question.difficulty ?? "medium",
    marks: Number(question.marks ?? 0),
    type: mapQuestionType(question.questionType),
    status: question.reviewStatus === "Approved" || question.reviewStatus === "Reviewed" ? "ready" : question.reviewStatus === "Rejected" ? "archived" : "draft",
    verificationStatus: question.reviewStatus === "Approved" || question.reviewStatus === "Reviewed" ? "verified" : question.reviewStatus === "Rejected" ? "needs-review" : "pending",
    co: question.courseOutcome ?? "Unmapped",
    keywords: question.keywords ?? [],
    source: question.sourceInstitution ?? "Source paper",
    sourcePaperId: question.sourcePaperId ?? undefined,
    sourceInstitution: question.sourceInstitution ?? undefined,
    sourceExamType: isExamType(question.sourceExamType) ? question.sourceExamType : undefined,
    sourceSession: question.sourceSession ?? undefined,
    sourceYear: question.sourceYear ?? undefined,
    topic: question.topic ?? undefined,
    extractionStatus: question.extractionStatus === "Verified" ? "verified" : question.extractionStatus === "Extracted" ? "pending" : "unavailable",
    sourcePage: question.sourcePage ? Number(question.sourcePage) : undefined,
    questionNumber: question.questionNumber ?? undefined,
    createdAt: question.createdAt ?? new Date().toISOString(),
    updatedAt: question.updatedAt ?? new Date().toISOString(),
    usageCount: 0,
    teacherNotes: "",
    usageHistory: [],
    recentEdits: [],
  }
}

// ---------------------------------------------------------------------------
// VERIFIED QUESTION DATA
//
// Only questions genuinely extracted from real source papers belong here.
// The previous SEED_QUESTIONS containing fabricated academic questions have
// been removed per the data accuracy rule.
//
// Question extraction from source PDFs is pending for all 18 source-backed
// RTMNU Semester 7 papers. No fake questions will be created to populate UI.
// ---------------------------------------------------------------------------

export const SEED_QUESTIONS: Question[] = []
