import demoData from "@/data/demo-previous-papers.json"
import { getUniversityById } from "@/data/universities"
import { getUnitsForSubject, type Question } from "@/lib/question-bank"

export interface PreviousPaper {
  isDemo: boolean
  id: string
  universityId: string
  universityName: string
  course: string
  branch: string
  semester: string
  subject: string
  year: string
  title: string
  pages: number
  questionCount: number
  preview: string[]
}

export interface PaperSearchCriteria {
  university: string
  course: string
  branch: string
  semester: string
  subject: string
  year: string
}

export interface PaperSearchResult {
  papers: PreviousPaper[]
  source: "demo" | "live"
}

interface DemoPaper {
  isDemo: boolean
  id: string
  universityId: string
  course: string
  branch: string
  semester: string
  subject: string
  year: string
  title: string
  pages: number
  questionCount: number
  preview: string[]
}

export const EMPTY_PAPER_SEARCH: PaperSearchCriteria = {
  university: "",
  course: "",
  branch: "",
  semester: "",
  subject: "",
  year: "",
}

const DEMO_SEARCH_LATENCY_MS = 350

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

function matchesPaper(criteria: PaperSearchCriteria, paper: DemoPaper): boolean {
  return (
    (!criteria.university || paper.universityId === criteria.university) &&
    (!criteria.course || paper.course === criteria.course) &&
    (!criteria.branch || paper.branch === criteria.branch) &&
    (!criteria.semester || paper.semester === criteria.semester) &&
    (!criteria.subject || paper.subject === criteria.subject) &&
    (!criteria.year || paper.year === criteria.year)
  )
}

function toPreviousPaper(record: DemoPaper): PreviousPaper {
  const university = getUniversityById(record.universityId)
  return {
    ...record,
    universityName: university?.name ?? record.universityId,
  }
}

async function searchDemoPapers(
  criteria: PaperSearchCriteria,
): Promise<PaperSearchResult> {
  await delay(DEMO_SEARCH_LATENCY_MS)
  const papers = demoData.papers
    .filter((record) => matchesPaper(criteria, record))
    .map(toPreviousPaper)
  return { papers, source: "demo" }
}

async function searchLivePapers(
  criteria: PaperSearchCriteria,
): Promise<PaperSearchResult> {
  const params = new URLSearchParams()
  Object.entries(criteria).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  const query = params.toString()
  const response = await fetch(`/api/previous-papers${query ? `?${query}` : ""}`, {
    headers: { Accept: "application/json" },
  })
  if (!response.ok) {
    throw new Error("Unable to fetch previous year papers")
  }
  const data = (await response.json()) as Partial<PaperSearchResult>
  return { papers: data.papers ?? [], source: "live" }
}

const LIVE_API_ENABLED = import.meta.env.VITE_PREVIOUS_PAPERS_API === "true"

export async function searchPreviousPapers(
  criteria: PaperSearchCriteria,
): Promise<PaperSearchResult> {
  if (LIVE_API_ENABLED) return searchLivePapers(criteria)
  return searchDemoPapers(criteria)
}

export function buildPaperQuestion(paper: PreviousPaper): Question {
  const date = new Date().toISOString().slice(0, 10)
  const units = getUnitsForSubject(paper.subject)
  return {
    id: crypto.randomUUID(),
    text: `Imported question · ${paper.title}`,
    modelAnswer: "",
    subject: paper.subject,
    unit: units[0] ?? "",
    bloomLevel: "understand",
    difficulty: "medium",
    marks: 2,
    type: "short-answer",
    status: "draft",
    verificationStatus: "pending",
    co: "",
    keywords: ["imported", "previous-paper"],
    source: paper.title,
    createdAt: date,
    updatedAt: date,
    usageCount: 0,
    teacherNotes: "",
    usageHistory: [],
    recentEdits: [{ id: crypto.randomUUID(), action: "Imported from previous year paper", date }],
  }
}
