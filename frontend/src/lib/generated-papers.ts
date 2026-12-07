import { buildBlueprint } from "@/lib/blueprint"
import {
  downloadPaper,
  type GeneratedPaper,
  type PaperSet,
  normalizeQuestionNumbers,
  type PaperQuestionGroup,
  buildMetadata,
} from "@/lib/generate-paper"
import { PAPER_PATTERNS, type PaperPattern } from "@/lib/paper-pattern"
import { formatDateLabel, subjectLabel } from "@/lib/question-bank"
import { getSubjectById } from "@/lib/academic-subjects"
import type { GeneratedPaperData } from "@/lib/api"

export type { GeneratedPaper, PaperSet }

export type GeneratedPaperStatus = "ready" | "draft" | "archived"

export interface GeneratedPaperRecord {
  id: string
  name: string
  subject: string
  createdAt: string
  marks: number
  sets: PaperSet[]
  status: GeneratedPaperStatus
  patternValue: string
  isDemo?: boolean
}

export interface GeneratedPaperFiltersState {
  search: string
  subject: string
  status: string
  set: string
}

export const EMPTY_GENERATED_PAPER_FILTERS: GeneratedPaperFiltersState = {
  search: "",
  subject: "",
  status: "",
  set: "",
}

export const GENERATED_PAPER_STATUS_OPTIONS = [
  { value: "ready", label: "Ready" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
]

export const GENERATED_PAPER_STATUS_LABELS: Record<GeneratedPaperStatus, string> = {
  ready: "Ready",
  draft: "Draft",
  archived: "Archived",
}

export const GENERATED_PAPER_STATUS_TONE: Record<
  GeneratedPaperStatus,
  "success" | "warning" | "neutral"
> = {
  ready: "success",
  draft: "warning",
  archived: "neutral",
}

export const GENERATED_PAPER_SET_OPTIONS = [
  { value: "A", label: "Set A" },
  { value: "B", label: "Set B" },
  { value: "C", label: "Set C" },
]

export const GENERATED_PAPER_SEED: GeneratedPaperRecord[] = [
  {
    id: "gp-01",
    name: "Data Structures — End Semester 2026",
    subject: "data-structures",
    createdAt: "2026-04-18",
    marks: 70,
    sets: ["A", "B", "C"],
    status: "ready",
    patternValue: "rtmnu-btech-70",
    isDemo: true,
  },
  {
    id: "gp-02",
    name: "Operating Systems — Internal Test I",
    subject: "operating-systems",
    createdAt: "2026-03-02",
    marks: 35,
    sets: ["A", "B"],
    status: "ready",
    patternValue: "rtmnu-btech-35",
    isDemo: true,
  },
  {
    id: "gp-03",
    name: "DBMS — Mid Semester",
    subject: "dbms",
    createdAt: "2026-02-14",
    marks: 70,
    sets: ["A", "B", "C"],
    status: "draft",
    patternValue: "rtmnu-btech-70",
    isDemo: true,
  },
  {
    id: "gp-04",
    name: "Computer Networks — End Semester 2026",
    subject: "computer-networks",
    createdAt: "2026-04-22",
    marks: 70,
    sets: ["A", "C"],
    status: "ready",
    patternValue: "rtmnu-btech-70",
    isDemo: true,
  },
  {
    id: "gp-05",
    name: "Data Structures — Internal Test II",
    subject: "data-structures",
    createdAt: "2026-01-09",
    marks: 35,
    sets: ["A", "B", "C"],
    status: "archived",
    patternValue: "rtmnu-btech-35",
    isDemo: true,
  },
  {
    id: "gp-06",
    name: "Operating Systems — End Semester 2025",
    subject: "operating-systems",
    createdAt: "2025-11-28",
    marks: 70,
    sets: ["A", "B", "C"],
    status: "archived",
    patternValue: "rtmnu-btech-70",
    isDemo: true,
  },
  {
    id: "gp-07",
    name: "Software Engineering — Internal Test I",
    subject: "software-engineering",
    createdAt: "2026-04-05",
    marks: 35,
    sets: ["A", "B"],
    status: "draft",
    patternValue: "rtmnu-btech-35",
    isDemo: true,
  },
  {
    id: "gp-08",
    name: "Cryptography & Network Security — End Semester",
    subject: "cryptography-network-security",
    createdAt: "2026-05-01",
    marks: 70,
    sets: ["A", "B", "C"],
    status: "ready",
    patternValue: "rtmnu-btech-70",
    isDemo: true,
  },
]

export function recordPatternLabel(record: GeneratedPaperRecord): string {
  return PAPER_PATTERNS.find((p) => p.value === record.patternValue)?.label ?? "Paper"
}

export function recordPatternInfo(record: GeneratedPaperRecord): PaperPattern | undefined {
  return PAPER_PATTERNS.find((p) => p.value === record.patternValue)
}

export function recordTimeLabel(record: GeneratedPaperRecord): string {
  return PAPER_PATTERNS.find((p) => p.value === record.patternValue)?.duration ?? ""
}

export function recordDateLabel(record: GeneratedPaperRecord): string {
  return formatDateLabel(record.createdAt)
}

export function buildPaperFromRecord(
  record: GeneratedPaperRecord,
  set: PaperSet,
): GeneratedPaper {
  // For historical records, reconstruct paper from the saved blueprint pattern
  const subject = getSubjectById(record.subject)
  const subjectId = subject?.id ?? record.subject
  
  // Build blueprint from the pattern
  const blueprint = buildBlueprint(record.patternValue, record.marks, subjectId, [])
  
  // Build paper structure directly from blueprint (without needing questions)
  // This mirrors the old generatePaper logic for historical records
  const questionGroups: PaperQuestionGroup[] = blueprint.questionGroups.map((blueprintGroup, groupIndex) => {
    const blueprintQuestion = blueprintGroup.questions[0]
    const subQuestionTemplates = blueprintQuestion?.subQuestions ?? []
    
    const subQuestions = subQuestionTemplates.map((sq) => ({
      label: sq.label,
      text: `[Question ${groupIndex + 1}.${sq.label} - ${sq.marks} marks]`,
      marks: sq.marks,
      bloomLevel: sq.bloomLevel,
      difficulty: sq.difficulty,
    }))

    return {
      number: groupIndex + 1,
      unit: blueprintGroup.unit || `Group ${groupIndex + 1}`,
      type: blueprintGroup.type,
      questions: [{
        label: blueprintQuestion?.label ?? `Q.${groupIndex + 1}`,
        marks: subQuestions.reduce((sum, subQuestion) => sum + subQuestion.marks, 0),
        subQuestions,
      }],
      totalMarks: subQuestions.reduce((sum, subQuestion) => sum + subQuestion.marks, 0),
    }
  })

  const normalizedGroups = normalizeQuestionNumbers(questionGroups)

  return {
    set,
    metadata: buildMetadata(blueprint, normalizedGroups, subjectId),
    blueprint,
    questionGroups: normalizedGroups,
    generatedAt: formatDateLabel(record.createdAt),
  }
}

export function downloadRecord(record: GeneratedPaperRecord, set: PaperSet): void {
  downloadPaper(buildPaperFromRecord(record, set), "pdf")
}

export function filterGeneratedPapers(
  records: GeneratedPaperRecord[],
  filters: GeneratedPaperFiltersState,
) {
  const search = filters.search.trim().toLowerCase()
  return records.filter((record) => {
    if (filters.subject && record.subject !== filters.subject) return false
    if (filters.status && record.status !== filters.status) return false
    if (filters.set && !record.sets.includes(filters.set as PaperSet)) return false
    if (!search) return true
    const haystack = `${record.name} ${subjectLabel(record.subject)}`.toLowerCase()
    return haystack.includes(search)
  })
}

export function apiPaperToGeneratedPaper(paper: GeneratedPaperData, set: PaperSet): GeneratedPaper {
  const subject = getSubjectById(paper.subjectId)
  const subjectId = subject?.id ?? paper.subjectId

  const savedQuestionGroups = paper.questionGroups?.length
    ? paper.questionGroups
    : paper.questions.map((q, idx) => ({
        number: idx + 1,
        unit: q.unit || `Question ${idx + 1}`,
        type: "compulsory" as const,
        questions: [{
          label: `Q.${idx + 1}`,
          marks: q.marks,
          subQuestions: [{
            label: "a",
            text: q.text,
            marks: q.marks,
            bloomLevel: q.bloomLevel?.toLowerCase() as any,
            difficulty: "medium" as const,
            co: q.courseOutcome,
            sourceQuestionId: q.questionId,
          }],
        }],
        totalMarks: q.marks,
      }))

  // Convert blueprint data
  const blueprint = {
    patternId: paper.blueprintId,
    patternLabel: "Saved Blueprint",
    university: "",
    maximumMarks: paper.totalMarks,
    totalMarks: paper.totalMarks,
    duration: "3 Hours",
    totalUnits: 0,
    instructions: [],
    questionGroups: savedQuestionGroups,
    totalQuestions: savedQuestionGroups.reduce(
      (sum, group) => sum + group.questions.reduce((questionSum, question) => questionSum + question.subQuestions.length, 0),
      0,
    ),
    choiceQuestions: savedQuestionGroups.reduce(
      (sum, group) => sum + (group.type === "choice"
        ? group.questions.reduce((questionSum, question) => questionSum + question.subQuestions.length, 0)
        : 0),
      0,
    ),
    validationErrors: [],
    subjectId,
  }

  const normalizedGroups = normalizeQuestionNumbers(savedQuestionGroups)

  return {
    set,
    metadata: buildMetadata(blueprint, normalizedGroups, subjectId),
    blueprint,
    questionGroups: normalizedGroups,
    generatedAt: formatDateLabel(paper.createdAt),
  }
}
