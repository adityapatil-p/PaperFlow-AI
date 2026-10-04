import {
  BLOOM_LEVEL_OPTIONS,
  DIFFICULTY_OPTIONS,
  QUESTION_TYPE_OPTIONS,
  bloomLevelLabel,
  type BloomLevel,
  type Difficulty,
  type QuestionType,
} from "@/lib/question-bank"
import { getSubjectById, getCourseOutcomes } from "@/lib/academic-subjects"

export interface ObeQuestion {
  id: string
  subject: string
  unit: string
  co: string
  bloom: BloomLevel
  difficulty: Difficulty
  type: QuestionType
  marks: number
  status: "ready" | "draft"
  confidence: number
}

export interface CoCoverage {
  co: string
  title: string
  questionCount: number
  marks: number
  percentage: number
}

export interface BloomDistribution {
  level: BloomLevel
  label: string
  questionCount: number
  marks: number
  percentage: number
}

export interface UnitDistribution {
  unit: string
  unitNumber: number
  questionCount: number
  marks: number
  percentage: number
}

export interface DifficultyDistribution {
  level: Difficulty
  label: string
  questionCount: number
  marks: number
  percentage: number
}

export interface CoBloomMatrixCell {
  co: string
  bloom: BloomLevel
  marks: number
  questionCount: number
}

export interface TypeSlice {
  value: QuestionType
  label: string
  count: number
  percent: number
}

export interface DataQuality {
  totalAnalyzed: number
  approvedVerified: number
  excludedDraftOrUnverified: number
  unmappedCO: number
  unclassifiedBloom: number
  missingMarks: number
  missingUnit: number
}

export interface ObeReport {
  generatedAt: string
  timeframe: string
  subjectId: string | null
  subjectName: string | null
  analysisSource: "question-bank" | "generated-paper"
  generatedPaperId: string | null
  generatedPaperTitle: string | null
  totalQuestions: number
  totalMarks: number
  coCoverage: CoCoverage[]
  bloomDistribution: BloomDistribution[]
  difficultyDistribution: DifficultyDistribution[]
  unitDistribution: UnitDistribution[]
  coBloomMatrix: CoBloomMatrixCell[]
  questionTypes: TypeSlice[]
  dataQuality: DataQuality
  hasRealData: boolean
}

export function buildObeReport(
  questions: ObeQuestion[],
  options: {
    subjectId?: string
    analysisSource?: "question-bank" | "generated-paper"
    generatedPaperId?: string
    generatedPaperTitle?: string
  } = {}
): ObeReport {
  const hasRealData = questions.length > 0

  const subjectId = options.subjectId ?? null
  const subject = subjectId ? getSubjectById(subjectId) : null
  const subjectName = subject?.name ?? null
  const canonicalCOs = subjectId ? getCourseOutcomes(subjectId) : []

  const bloomCounts = Object.fromEntries(BLOOM_LEVEL_OPTIONS.map(o => [o.value as BloomLevel, 0])) as Record<BloomLevel, number>
  const bloomMarks = Object.fromEntries(BLOOM_LEVEL_OPTIONS.map(o => [o.value as BloomLevel, 0])) as Record<BloomLevel, number>
  const difficultyCounts = Object.fromEntries(DIFFICULTY_OPTIONS.map(o => [o.value as Difficulty, 0])) as Record<Difficulty, number>
  const difficultyMarks = Object.fromEntries(DIFFICULTY_OPTIONS.map(o => [o.value as Difficulty, 0])) as Record<Difficulty, number>
  const typeCounts = Object.fromEntries(QUESTION_TYPE_OPTIONS.map(o => [o.value as QuestionType, 0])) as Record<QuestionType, number>
  const typeMarks = Object.fromEntries(QUESTION_TYPE_OPTIONS.map(o => [o.value as QuestionType, 0])) as Record<QuestionType, number>
  const coCounts: Record<string, number> = {}
  const coMarks: Record<string, number> = {}
  const unitCounts: Record<string, number> = {}
  const unitMarks: Record<string, number> = {}
  const coBloomMarks: Record<string, Record<BloomLevel, number>> = {}
  const coBloomCounts: Record<string, Record<BloomLevel, number>> = {}

  for (const level of BLOOM_LEVEL_OPTIONS) {
    bloomCounts[level.value as BloomLevel] = 0
    bloomMarks[level.value as BloomLevel] = 0
  }
  for (const option of DIFFICULTY_OPTIONS) {
    difficultyCounts[option.value as Difficulty] = 0
    difficultyMarks[option.value as Difficulty] = 0
  }
  for (const option of QUESTION_TYPE_OPTIONS) {
    typeCounts[option.value as QuestionType] = 0
    typeMarks[option.value as QuestionType] = 0
  }

  let totalMarks = 0
  let questionsWithMarks = 0
  let missingMarksCount = 0
  let missingUnitCount = 0
  let unmappedCOCount = 0
  let unclassifiedBloomCount = 0

  for (const item of questions) {
    const marks = item.marks ?? 0
    if (marks > 0) {
      totalMarks += marks
      questionsWithMarks++
    } else {
      missingMarksCount++
    }

    if (!item.unit || item.unit.trim() === "") missingUnitCount++
    if (!item.co || item.co === "Unmapped") unmappedCOCount++
    if (!item.bloom || !BLOOM_LEVEL_OPTIONS.some(o => o.value === item.bloom)) unclassifiedBloomCount++

    bloomCounts[item.bloom] += 1
    bloomMarks[item.bloom] += marks
    difficultyCounts[item.difficulty] += 1
    difficultyMarks[item.difficulty] += marks
    typeCounts[item.type] += 1
    typeMarks[item.type] += marks

    const coKey = item.co || "Unmapped"
    coCounts[coKey] = (coCounts[coKey] ?? 0) + 1
    coMarks[coKey] = (coMarks[coKey] ?? 0) + marks

    const unitKey = item.unit || "Unknown"
    unitCounts[unitKey] = (unitCounts[unitKey] ?? 0) + 1
    unitMarks[unitKey] = (unitMarks[unitKey] ?? 0) + marks

    if (!coBloomMarks[coKey]) {
      const initialMarks = Object.fromEntries(BLOOM_LEVEL_OPTIONS.map(o => [o.value as BloomLevel, 0])) as Record<BloomLevel, number>
      const initialCounts = Object.fromEntries(BLOOM_LEVEL_OPTIONS.map(o => [o.value as BloomLevel, 0])) as Record<BloomLevel, number>
      coBloomMarks[coKey] = initialMarks
      coBloomCounts[coKey] = initialCounts
    }
    coBloomMarks[coKey][item.bloom] += marks
    coBloomCounts[coKey][item.bloom] += 1
  }

  const totalQuestions = questions.length

  const bloomDistribution: BloomDistribution[] = BLOOM_LEVEL_OPTIONS.map((option) => ({
    level: option.value as BloomLevel,
    label: bloomLevelLabel(option.value),
    questionCount: bloomCounts[option.value as BloomLevel],
    marks: bloomMarks[option.value as BloomLevel],
    percentage: totalMarks > 0 ? Math.round((bloomMarks[option.value as BloomLevel] / totalMarks) * 100) : 0,
  }))

  const difficultyDistribution: DifficultyDistribution[] = DIFFICULTY_OPTIONS.map((option) => ({
    level: option.value as Difficulty,
    label: option.label,
    questionCount: difficultyCounts[option.value as Difficulty],
    marks: difficultyMarks[option.value as Difficulty],
    percentage: totalMarks > 0 ? Math.round((difficultyMarks[option.value as Difficulty] / totalMarks) * 100) : 0,
  }))

  const unitDistEntries = Object.entries(unitMarks)
    .sort((a, b) => b[1] - a[1])
    .map(([unit, marks]) => ({
      unit,
      unitNumber: 0,
      questionCount: unitCounts[unit] ?? 0,
      marks,
      percentage: totalMarks > 0 ? Math.round((marks / totalMarks) * 100) : 0,
    }))

  const coCoverage: CoCoverage[] = canonicalCOs.map((co) => {
    const marks = coMarks[co.code] ?? 0
    const count = coCounts[co.code] ?? 0
    return {
      co: co.code,
      title: co.description,
      questionCount: count,
      marks,
      percentage: totalMarks > 0 ? Math.round((marks / totalMarks) * 100) : 0,
    }
  })

  const unmappedMarks = coMarks["Unmapped"] ?? 0
  const unmappedCount = coCounts["Unmapped"] ?? 0
  if (unmappedCount > 0 || unmappedMarks > 0) {
    coCoverage.push({
      co: "Unmapped",
      title: "Questions without CO mapping",
      questionCount: unmappedCount,
      marks: unmappedMarks,
      percentage: totalMarks > 0 ? Math.round((unmappedMarks / totalMarks) * 100) : 0,
    })
  }

  const coBloomMatrix: CoBloomMatrixCell[] = []
  for (const co of canonicalCOs) {
    for (const level of BLOOM_LEVEL_OPTIONS) {
      const marks = coBloomMarks[co.code]?.[level.value as BloomLevel] ?? 0
      const count = coBloomCounts[co.code]?.[level.value as BloomLevel] ?? 0
      if (marks > 0 || count > 0) {
        coBloomMatrix.push({
          co: co.code,
          bloom: level.value as BloomLevel,
          marks,
          questionCount: count,
        })
      }
    }
  }
  if (coBloomMarks["Unmapped"]) {
    for (const level of BLOOM_LEVEL_OPTIONS) {
      const marks = coBloomMarks["Unmapped"][level.value as BloomLevel] ?? 0
      const count = coBloomCounts["Unmapped"][level.value as BloomLevel] ?? 0
      if (marks > 0 || count > 0) {
        coBloomMatrix.push({
          co: "Unmapped",
          bloom: level.value as BloomLevel,
          marks,
          questionCount: count,
        })
      }
    }
  }

  const types: TypeSlice[] = QUESTION_TYPE_OPTIONS.map((option) => ({
    value: option.value as QuestionType,
    label: option.label,
    count: typeCounts[option.value as QuestionType],
    percent: totalQuestions > 0
      ? Math.round((typeCounts[option.value as QuestionType] / totalQuestions) * 100)
      : 0,
  })).filter((slice) => slice.count > 0)

  const dataQuality: DataQuality = {
    totalAnalyzed: totalQuestions,
    approvedVerified: questions.filter(q => q.status === "ready").length,
    excludedDraftOrUnverified: questions.filter(q => q.status === "draft").length,
    unmappedCO: unmappedCOCount,
    unclassifiedBloom: unclassifiedBloomCount,
    missingMarks: missingMarksCount,
    missingUnit: missingUnitCount,
  }

  return {
    generatedAt: new Date().toLocaleString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
    timeframe: "Full Semester · 2026",
    subjectId,
    subjectName,
    analysisSource: options.analysisSource ?? "question-bank",
    generatedPaperId: options.generatedPaperId ?? null,
    generatedPaperTitle: options.generatedPaperTitle ?? null,
    totalQuestions,
    totalMarks,
    coCoverage,
    bloomDistribution,
    difficultyDistribution,
    unitDistribution: unitDistEntries,
    coBloomMatrix,
    questionTypes: types,
    dataQuality,
    hasRealData,
  }
}

export function reportToText(report: ObeReport): string {
  const lines: string[] = []
  lines.push("# OBE Report")
  lines.push(`Generated: ${report.generatedAt}`)
  lines.push(`Timeframe: ${report.timeframe}`)
  lines.push(`Subject: ${report.subjectName ?? "All"} (${report.subjectId ?? "N/A"})`)
  lines.push(`Analysis Source: ${report.analysisSource}`)
  if (report.generatedPaperId) lines.push(`Generated Paper: ${report.generatedPaperTitle} (${report.generatedPaperId})`)
  lines.push("")
  lines.push("## Summary")
  lines.push(`Total questions analyzed: ${report.totalQuestions}`)
  lines.push(`Total marks analyzed: ${report.totalMarks}`)
  lines.push("")
  lines.push("## CO Coverage")
  for (const co of report.coCoverage) {
    lines.push(`${co.co} — ${co.title}: ${co.marks} marks (${co.questionCount} questions, ${co.percentage}%)`)
  }
  lines.push("")
  lines.push("## Bloom Distribution")
  for (const bloom of report.bloomDistribution) {
    lines.push(`${bloom.label}: ${bloom.marks} marks (${bloom.questionCount} questions, ${bloom.percentage}%)`)
  }
  lines.push("")
  lines.push("## Unit Distribution")
  for (const unit of report.unitDistribution) {
    lines.push(`${unit.unit}: ${unit.marks} marks (${unit.questionCount} questions, ${unit.percentage}%)`)
  }
  lines.push("")
  lines.push("## CO × Bloom Matrix (Marks)")
  const cos = [...new Set(report.coBloomMatrix.map(m => m.co))]
  const blooms = BLOOM_LEVEL_OPTIONS.map(o => o.value as BloomLevel)
  lines.push("CO\\Bloom," + blooms.map(b => bloomLevelLabel(b)).join(","))
  for (const co of cos) {
    const row = blooms.map(b => {
      const cell = report.coBloomMatrix.find(m => m.co === co && m.bloom === b)
      return cell ? String(cell.marks) : "0"
    })
    lines.push(`${co},${row.join(",")}`)
  }
  lines.push("")
  lines.push("## Question Types")
  for (const slice of report.questionTypes) {
    lines.push(`${slice.label}: ${slice.count} (${slice.percent}%)`)
  }
  lines.push("")
  lines.push("## Data Quality")
  lines.push(`Approved & Verified: ${report.dataQuality.approvedVerified}`)
  lines.push(`Excluded (Draft/Unverified): ${report.dataQuality.excludedDraftOrUnverified}`)
  lines.push(`Unmapped CO: ${report.dataQuality.unmappedCO}`)
  lines.push(`Unclassified Bloom: ${report.dataQuality.unclassifiedBloom}`)
  lines.push(`Missing Marks: ${report.dataQuality.missingMarks}`)
  lines.push(`Missing Unit: ${report.dataQuality.missingUnit}`)
  return lines.join("\n")
}

export function exportObeReport(report: ObeReport): void {
  const blob = new Blob([reportToText(report)], { type: "text/markdown;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = `obe-report-${report.subjectId ?? "all"}-${new Date().toISOString().slice(0, 10)}.md`
  anchor.click()
  URL.revokeObjectURL(url)
}