import { bloomLevelLabel, type BloomLevel } from "@/lib/question-bank"

export type MappingStatus = "approved" | "pending" | "needs-review"

export type AIReviewStatus = "pending" | "accepted" | "rejected" | "modified"

export interface BloomMapping {
  id: string
  question: string
  subject: string
  unit: string
  suggestedBloom: BloomLevel
  confidence: number
  status: MappingStatus
  detectedVerbs: string[]
  reason: string
  learningOutcome: string
  teacherNotes: string
  // AI suggestion fields
  aiSuggestedBloom?: string
  aiBloomConfidence?: number
  aiBloomRationale?: string
  aiSuggestedCO?: string
  aiCOConfidence?: number
  aiCORationale?: string
  aiReviewStatus?: AIReviewStatus
  aiProcessedAt?: string
}

export const MAPPING_STATUS_LABELS: Record<MappingStatus, string> = {
  approved: "Approved",
  pending: "Pending",
  "needs-review": "Needs Review",
}

export const MAPPING_STATUS_TONE: Record<
  MappingStatus,
  "neutral" | "success" | "warning" | "danger"
> = {
  approved: "success",
  pending: "warning",
  "needs-review": "danger",
}

export const AI_REVIEW_STATUS_LABELS: Record<AIReviewStatus, string> = {
  pending: "Pending Review",
  accepted: "Accepted",
  rejected: "Rejected",
  modified: "Modified",
}

export const AI_REVIEW_STATUS_TONE: Record<AIReviewStatus, "neutral" | "success" | "warning" | "danger"> = {
  pending: "warning",
  accepted: "success",
  rejected: "danger",
  modified: "neutral",
}

export function mappingStatusLabel(value: string) {
  return MAPPING_STATUS_LABELS[value as MappingStatus] ?? value
}

export function aiReviewStatusLabel(value: string) {
  return AI_REVIEW_STATUS_LABELS[value as AIReviewStatus] ?? value
}

export const LEVEL_PRIORITY: BloomLevel[] = [
  "create",
  "evaluate",
  "analyze",
  "apply",
  "understand",
  "remember",
]

export const BLOOM_VERBS: Record<BloomLevel, string[]> = {
  remember: [
    "define",
    "list",
    "state",
    "name",
    "recall",
    "identify",
    "label",
    "match",
    "select",
    "what is",
    "what are",
  ],
  understand: [
    "explain",
    "describe",
    "summarize",
    "discuss",
    "interpret",
    "classify",
    "paraphrase",
    "illustrate",
    "outline",
    "give examples",
    "elaborate",
    "relate",
  ],
  apply: [
    "apply",
    "use",
    "solve",
    "calculate",
    "compute",
    "demonstrate",
    "implement",
    "execute",
    "perform",
    "operate",
    "prepare",
    "produce",
    "write",
    "show",
    "simulate",
    "derive",
    "normalize",
  ],
  analyze: [
    "analyze",
    "analyse",
    "examine",
    "inspect",
    "investigate",
    "trace",
    "break down",
    "diagram",
    "distinguish",
    "experiment",
    "test",
    "categorize",
    "explain the difference",
    "difference between",
  ],
  evaluate: [
    "evaluate",
    "assess",
    "judge",
    "critique",
    "appraise",
    "argue",
    "defend",
    "justify",
    "recommend",
    "support",
    "rank",
    "review",
    "verify",
    "decide",
    "rate",
    "debate",
  ],
  create: [
    "design",
    "create",
    "build",
    "construct",
    "develop",
    "formulate",
    "generate",
    "invent",
    "compose",
    "plan",
    "propose",
    "devise",
    "synthesize",
    "author",
    "originate",
  ],
}

export const BLOOM_DEFINITIONS: Record<BloomLevel, string> = {
  remember: "recall and recognize basic facts and terminology",
  understand: "explain ideas and concepts in your own words",
  apply: "use knowledge to solve problems in new situations",
  analyze: "break information into parts and examine the relationships between them",
  evaluate: "judge and justify decisions against defined criteria",
  create: "produce original work by combining elements in novel ways",
}

export const BLOOM_BAR: Record<BloomLevel, string> = {
  remember: "bg-sky-500",
  understand: "bg-blue-500",
  apply: "bg-success",
  analyze: "bg-warning",
  evaluate: "bg-primary",
  create: "bg-pink-500",
}

function textIncludes(text: string, verb: string): boolean {
  const normalized = text.toLowerCase()
  if (verb.includes(" ")) return normalized.includes(verb)
  return new RegExp(`\\b${verb}\\b`, "i").test(text)
}

export function getDetectedVerbs(text: string): string[] {
  const found: string[] = []
  for (const level of LEVEL_PRIORITY) {
    for (const verb of BLOOM_VERBS[level]) {
      if (textIncludes(text, verb)) found.push(verb)
    }
  }
  return found
}

export function detectBloomLevels(text: string): BloomLevel[] {
  const detected = new Set<BloomLevel>()
  for (const level of LEVEL_PRIORITY) {
    if (BLOOM_VERBS[level].some((verb) => textIncludes(text, verb))) {
      detected.add(level)
    }
  }
  return LEVEL_PRIORITY.filter((level) => detected.has(level))
}

export function suggestBloomLevel(text: string): BloomLevel {
  const detected = detectBloomLevels(text)
  return detected[0] ?? "understand"
}

export function confidenceFor(text: string, suggested: BloomLevel): number {
  const verbs = getDetectedVerbs(text)
  if (verbs.length === 0) return 62
  const depth = LEVEL_PRIORITY.indexOf(suggested)
  const score = 72 + Math.min(verbs.length, 4) * 5 + (LEVEL_PRIORITY.length - 1 - depth) * 2
  return Math.max(60, Math.min(96, score))
}

export function confidenceBand(confidence: number): "high" | "medium" | "low" {
  if (confidence >= 85) return "high"
  if (confidence >= 72) return "medium"
  return "low"
}

export function confidenceTone(confidence: number) {
  const band = confidenceBand(confidence)
  return {
    high: "text-success",
    medium: "text-warning",
    low: "text-destructive",
  }[band]
}

export function confidenceBar(confidence: number) {
  const band = confidenceBand(confidence)
  return {
    high: "bg-success",
    medium: "bg-warning",
    low: "bg-destructive",
  }[band]
}

export function buildMappingReason(level: BloomLevel, verbs: string[]): string {
  const label = bloomLevelLabel(level).toLowerCase()
  const definition = BLOOM_DEFINITIONS[level]
  if (verbs.length === 0) {
    return `No strong action verbs detected; classified as ${label} based on the question stem.`
  }
  const quoted = verbs.slice(0, 4).map((verb) => `“${verb}”`).join(", ")
  return `Action verbs like ${quoted} align with the ${label} tier — ${definition}.`
}

interface RawMapping {
  id: string
  question: string
  subject: string
  unit: string
  learningOutcome: string
  teacherNotes: string
  status: MappingStatus
}

const RAW_MAPPINGS: RawMapping[] = [
  {
    id: "bm-01",
    question: "Define a queue and list its basic operations with the FIFO principle.",
    subject: "data-structures",
    unit: "Stacks & Queues",
    learningOutcome: "CO2: Model real-world problems using stacks and queues.",
    teacherNotes: "",
    status: "approved",
  },
  {
    id: "bm-02",
    question: "Explain the role of the process scheduler and describe how context switching works in an operating system.",
    subject: "operating-systems",
    unit: "CPU Scheduling",
    learningOutcome: "CO2: Explain the role of the scheduler in process management.",
    teacherNotes: "Pair with a small timing diagram when presenting.",
    status: "approved",
  },
  {
    id: "bm-03",
    question: "Write an algorithm to insert a node at the end of a singly linked list and compute its time complexity.",
    subject: "data-structures",
    unit: "Arrays & Linked Lists",
    learningOutcome: "CO1: Implement and analyse operations on linear data structures.",
    teacherNotes: "",
    status: "pending",
  },
  {
    id: "bm-04",
    question: "Analyse the differences between pre-emptive and non-pre-emptive CPU scheduling and trace the resulting Gantt chart.",
    subject: "operating-systems",
    unit: "CPU Scheduling",
    learningOutcome: "CO2: Compare scheduling algorithms and their impact on performance.",
    teacherNotes: "",
    status: "pending",
  },
  {
    id: "bm-05",
    question: "Evaluate the Banker's algorithm as a deadlock avoidance technique and justify your conclusion with a safety sequence.",
    subject: "operating-systems",
    unit: "Deadlocks",
    learningOutcome: "CO4: Apply deadlock avoidance strategies in resource allocation.",
    teacherNotes: "Verify the safety sequence is worked out step by step.",
    status: "pending",
  },
  {
    id: "bm-06",
    question: "Design an ER diagram for a library management system and formulate the corresponding relational schema.",
    subject: "dbms",
    unit: "ER & Relational Model",
    learningOutcome: "CO1: Model database requirements using ER diagrams.",
    teacherNotes: "",
    status: "approved",
  },
  {
    id: "bm-07",
    question: "Summarize the ACID properties of database transactions with a banking example.",
    subject: "dbms",
    unit: "Transactions",
    learningOutcome: "CO4: Explain transaction properties and recovery mechanisms.",
    teacherNotes: "",
    status: "needs-review",
  },
  {
    id: "bm-08",
    question: "Normalize the given relation up to 3NF and show each decomposition step with functional dependencies.",
    subject: "dbms",
    unit: "Normalization",
    learningOutcome: "CO3: Apply normalization to eliminate redundancy.",
    teacherNotes: "",
    status: "pending",
  },
  {
    id: "bm-09",
    question: "Trace the output of an in-order traversal on the given binary tree and compare it with a pre-order traversal.",
    subject: "data-structures",
    unit: "Trees & Heaps",
    learningOutcome: "CO3: Apply tree traversal techniques to solve problems.",
    teacherNotes: "",
    status: "pending",
  },
  {
    id: "bm-10",
    question: "Assess the effectiveness of round robin scheduling for time-sharing systems and recommend a fair time quantum.",
    subject: "operating-systems",
    unit: "CPU Scheduling",
    learningOutcome: "CO2: Evaluate scheduling policies for fairness and responsiveness.",
    teacherNotes: "Consider contrasting with shortest remaining time first.",
    status: "needs-review",
  },
  {
    id: "bm-11",
    question: "Propose a routing protocol for a mobile ad-hoc network and devise a recovery mechanism for link failures.",
    subject: "computer-networks",
    unit: "Routing Algorithms",
    learningOutcome: "CO4: Design network protocols for emerging topologies.",
    teacherNotes: "",
    status: "pending",
  },
  {
    id: "bm-12",
    question: "Describe the functions performed at each layer of the OSI model with suitable examples.",
    subject: "computer-networks",
    unit: "Network Layer",
    learningOutcome: "CO1: Describe the layered architecture of computer networks.",
    teacherNotes: "",
    status: "pending",
  },
]

function buildMapping(record: RawMapping): BloomMapping {
  const suggested = suggestBloomLevel(record.question)
  const verbs = getDetectedVerbs(record.question)
  return {
    ...record,
    suggestedBloom: suggested,
    confidence: confidenceFor(record.question, suggested),
    detectedVerbs: verbs,
    reason: buildMappingReason(suggested, verbs),
  }
}

export const MOCK_BLOOM_MAPPINGS: BloomMapping[] = RAW_MAPPINGS.map(buildMapping)
