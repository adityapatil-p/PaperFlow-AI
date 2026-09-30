import {
  BLOOM_LEVEL_OPTIONS,
  DIFFICULTY_OPTIONS,
  QUESTION_TYPE_OPTIONS,
  SUBJECTS,
  bloomLevelLabel,
  type BloomLevel,
  type Difficulty,
  type QuestionType,
} from "@/lib/question-bank"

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

export interface CoAttainment {
  co: string
  title: string
  attainment: number
}

export interface TypeSlice {
  value: QuestionType
  label: string
  count: number
  percent: number
}

export interface ObeReport {
  generatedAt: string
  timeframe: string
  totalQuestions: number
  readyQuestions: number
  draftQuestions: number
  subjects: number
  unitsCovered: number
  totalUnits: number
  bloomCoverage: number
  averageConfidence: number
  overallAttainment: number
  bloom: Record<BloomLevel, number>
  difficulty: Record<Difficulty, number>
  types: TypeSlice[]
  coAttainment: CoAttainment[]
  hasRealData: boolean
}

function question(
  id: string,
  subject: string,
  unit: string,
  co: string,
  bloom: BloomLevel,
  difficulty: Difficulty,
  type: QuestionType,
  marks: number,
  status: "ready" | "draft" = "ready",
): ObeQuestion {
  const index = Number(id.replace(/\D/g, ""))
  return {
    id,
    subject,
    unit,
    co,
    bloom,
    difficulty,
    type,
    marks,
    status,
    confidence: 82 + ((index * 5) % 12),
  }
}

const OBE_QUESTIONS: ObeQuestion[] = [
  question("q01", "data-structures", "Stacks & Queues", "CO1", "remember", "easy", "mcq", 2),
  question("q02", "data-structures", "Stacks & Queues", "CO1", "understand", "easy", "short-answer", 5),
  question("q03", "data-structures", "Arrays & Linked Lists", "CO2", "apply", "medium", "long-answer", 10),
  question("q04", "data-structures", "Trees & Heaps", "CO3", "apply", "medium", "short-answer", 5),
  question("q05", "data-structures", "Sorting & Searching", "CO3", "analyze", "medium", "long-answer", 10),
  question("q06", "data-structures", "Hashing", "CO2", "create", "hard", "long-answer", 10),
  question("q07", "operating-systems", "Processes & Threads", "CO1", "remember", "easy", "mcq", 2),
  question("q08", "operating-systems", "CPU Scheduling", "CO2", "understand", "easy", "short-answer", 5),
  question("q09", "operating-systems", "CPU Scheduling", "CO3", "apply", "medium", "numerical", 5),
  question("q10", "operating-systems", "CPU Scheduling", "CO3", "analyze", "medium", "long-answer", 10),
  question("q11", "operating-systems", "Deadlocks", "CO4", "evaluate", "hard", "long-answer", 10),
  question("q12", "operating-systems", "Memory Management", "CO4", "analyze", "medium", "long-answer", 10),
  question("q13", "dbms", "ER & Relational Model", "CO1", "remember", "easy", "mcq", 2),
  question("q14", "dbms", "Transactions", "CO2", "understand", "easy", "short-answer", 5),
  question("q15", "dbms", "Normalization", "CO3", "apply", "medium", "long-answer", 10),
  question("q16", "dbms", "SQL & Query Processing", "CO3", "apply", "medium", "fill-blank", 5),
  question("q17", "dbms", "Indexing & Storage", "CO4", "evaluate", "medium", "long-answer", 10),
  question("q18", "computer-networks", "Network Layer", "CO1", "remember", "easy", "mcq", 2),
  question("q19", "computer-networks", "Routing Algorithms", "CO3", "understand", "medium", "short-answer", 5),
  question("q20", "computer-networks", "Routing Algorithms", "CO5", "create", "hard", "long-answer", 10),
  question("q21", "computer-networks", "Transport Layer", "CO3", "analyze", "medium", "long-answer", 10),
  question("q22", "software-engineering", "Software Process Models", "CO1", "remember", "easy", "true-false", 2),
  question("q23", "software-engineering", "Requirements Engineering", "CO2", "understand", "easy", "short-answer", 5),
  question("q24", "software-engineering", "Design & Architecture", "CO5", "create", "medium", "long-answer", 10),
  question("q25", "software-engineering", "Software Testing", "CO5", "evaluate", "hard", "long-answer", 10),
  question("q26", "cryptography-network-security", "Classical & Modern Ciphers", "CO1", "remember", "easy", "mcq", 2),
  question("q27", "cryptography-network-security", "Classical & Modern Ciphers", "CO2", "understand", "easy", "fill-blank", 2),
  question("q28", "cryptography-network-security", "Block & Stream Ciphers", "CO3", "apply", "medium", "numerical", 5),
  question("q29", "cryptography-network-security", "Public Key Cryptography", "CO6", "evaluate", "hard", "long-answer", 10),
  question("q30", "cryptography-network-security", "Authentication & Key Management", "CO6", "create", "hard", "long-answer", 10, "draft"),
]

const CO_ATTAINMENT: CoAttainment[] = [
  { co: "CO1", title: "Recall fundamentals and terminology", attainment: 88 },
  { co: "CO2", title: "Explain concepts with supporting examples", attainment: 84 },
  { co: "CO3", title: "Apply methods to standard problems", attainment: 79 },
  { co: "CO4", title: "Analyze systems, trade-offs and behaviors", attainment: 74 },
  { co: "CO5", title: "Evaluate and justify proposed solutions", attainment: 71 },
  { co: "CO6", title: "Design original artifacts and protocols", attainment: 66 },
]

function percentageMap<T extends string>(counts: Record<T, number>, keys: readonly string[]): Record<T, number> {
  const total = (Object.values(counts) as number[]).reduce((sum, value) => sum + value, 0)
  const result = {} as Record<T, number>
  for (const key of keys) {
    const value = counts[key as T] ?? 0
    result[key as T] = total > 0 ? Math.round((value / total) * 100) : 0
  }
  return result
}

export function buildObeReport(questions: ObeQuestion[] = []): ObeReport {
  const hasRealData = questions.length > 0
  const dataSource = hasRealData ? questions : OBE_QUESTIONS

  const bloomCounts = {} as Record<BloomLevel, number>
  const difficultyCounts = {} as Record<Difficulty, number>
  const typeCounts = {} as Record<QuestionType, number>
  for (const level of BLOOM_LEVEL_OPTIONS) bloomCounts[level.value as BloomLevel] = 0
  for (const option of DIFFICULTY_OPTIONS) difficultyCounts[option.value as Difficulty] = 0
  for (const option of QUESTION_TYPE_OPTIONS) typeCounts[option.value as QuestionType] = 0

  for (const item of dataSource) {
    bloomCounts[item.bloom] += 1
    difficultyCounts[item.difficulty] += 1
    typeCounts[item.type] += 1
  }

  const totalQuestions = dataSource.length
  const readyQuestions = dataSource.filter((item) => item.status === "ready").length
  const unitsCovered = new Set(dataSource.map((item) => `${item.subject}|${item.unit}`)).size
  const totalUnits = SUBJECTS.reduce((sum, subject) => sum + subject.units.length, 0)
  const bloomCoverage = BLOOM_LEVEL_OPTIONS.filter(
    (option) => bloomCounts[option.value as BloomLevel] > 0,
  ).length
  const averageConfidence = totalQuestions > 0
    ? Math.round(dataSource.reduce((sum, item) => sum + item.confidence, 0) / totalQuestions)
    : 0
  const overallAttainment = hasRealData
    ? Math.round(
        CO_ATTAINMENT.reduce((sum, item) => sum + item.attainment, 0) / CO_ATTAINMENT.length,
      )
    : 0

  const types: TypeSlice[] = QUESTION_TYPE_OPTIONS.map((option) => ({
    value: option.value as QuestionType,
    label: option.label,
    count: typeCounts[option.value as QuestionType],
    percent:
      totalQuestions > 0
        ? Math.round((typeCounts[option.value as QuestionType] / totalQuestions) * 100)
        : 0,
  })).filter((slice) => slice.count > 0)

  return {
    generatedAt: new Date().toLocaleString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
    timeframe: "Full Semester · 2026",
    totalQuestions,
    readyQuestions,
    draftQuestions: totalQuestions - readyQuestions,
    subjects: hasRealData ? new Set(dataSource.map((item) => item.subject)).size : 0,
    unitsCovered: hasRealData ? unitsCovered : 0,
    totalUnits,
    bloomCoverage: hasRealData ? bloomCoverage : 0,
    averageConfidence,
    overallAttainment,
    bloom: percentageMap(bloomCounts, BLOOM_LEVEL_OPTIONS.map((option) => option.value)),
    difficulty: percentageMap(difficultyCounts, DIFFICULTY_OPTIONS.map((option) => option.value)),
    types,
    coAttainment: hasRealData ? CO_ATTAINMENT : [],
    hasRealData,
  }
}

export function reportToText(report: ObeReport): string {
  const lines: string[] = []
  lines.push("# OBE Report")
  lines.push(`Generated: ${report.generatedAt}`)
  lines.push(`Timeframe: ${report.timeframe}`)
  lines.push("")
  lines.push("## Summary")
  lines.push(`Total questions: ${report.totalQuestions}`)
  lines.push(`Ready to use: ${report.readyQuestions}`)
  lines.push(`Subjects covered: ${report.subjects}`)
  lines.push(`Units covered: ${report.unitsCovered}/${report.totalUnits}`)
  lines.push(`Bloom coverage: ${report.bloomCoverage}/6`)
  lines.push(`Average confidence: ${report.averageConfidence}%`)
  lines.push(`Overall attainment: ${report.overallAttainment}%`)
  lines.push("")
  lines.push("## Bloom Coverage")
  for (const option of BLOOM_LEVEL_OPTIONS) {
    lines.push(`${bloomLevelLabel(option.value)}: ${report.bloom[option.value as BloomLevel]}%`)
  }
  lines.push("")
  lines.push("## Difficulty Distribution")
  for (const option of DIFFICULTY_OPTIONS) {
    lines.push(`${option.label}: ${report.difficulty[option.value as Difficulty]}%`)
  }
  lines.push("")
  lines.push("## Question Types")
  for (const slice of report.types) {
    lines.push(`${slice.label}: ${slice.count} (${slice.percent}%)`)
  }
  lines.push("")
  lines.push("## CO Mapping")
  for (const co of report.coAttainment) {
    lines.push(`${co.co} — ${co.title}: ${co.attainment}%`)
  }
  return lines.join("\n")
}

export function exportObeReport(report: ObeReport): void {
  const blob = new Blob([reportToText(report)], { type: "text/markdown;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = `obe-report-${new Date().toISOString().slice(0, 10)}.md`
  anchor.click()
  URL.revokeObjectURL(url)
}
