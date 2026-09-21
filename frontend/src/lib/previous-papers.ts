import demoData from "@/data/demo-previous-papers.json"
import { getUniversityById } from "@/data/universities"
import { getUnitsForSubject, type Question } from "@/lib/question-bank"

export type ExamType =
  | "University Examination"
  | "MST"
  | "PUT"
  | "Internal Examination"
  | "College Examination"
  | "Other Verified Source"

export type Session = "Winter" | "Summer" | string

export type InstitutionType = "University" | "College" | "Institute" | "Other"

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
  /** Canonical subject ID reference */
  subjectId?: string
  /** Course code from academic registry */
  courseCode?: string
  /** Exam type */
  examType?: ExamType
  /** Session (Winter/Summer) */
  session?: Session
  /** Source URL if available */
  sourceUrl?: string
  /** Verification status */
  verified?: boolean
  /** Questions extracted from this paper */
  questions?: string[]
  /** Institution name (e.g., "RTMNU", "KDK College of Engineering") */
  institution?: string
  /** Institution type */
  institutionType?: InstitutionType
  /** University name (full) */
  university?: string
  /** Branch (full name) */
  branchFull?: string
  /** Academic scheme */
  scheme?: string
  /** Total marks */
  totalMarks?: number
  /** Source name (e.g., "RTMNUOnline archive") */
  sourceName?: string
  /** Verification note */
  verificationNote?: string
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

export const EMPTY_PREVIOUS_PAPER_FILTERS = {
  search: "",
  institution: "",
  examType: "",
  session: "",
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

/**
 * Filter previous papers by subject ID.
 */
export function filterPapersBySubjectId(papers: PreviousPaper[], subjectId: string): PreviousPaper[] {
  return papers.filter((paper) => paper.subjectId === subjectId || paper.subject === subjectId)
}

/**
 * Filter previous papers by exam type.
 */
export function filterPapersByExamType(papers: PreviousPaper[], examType: ExamType): PreviousPaper[] {
  return papers.filter((paper) => paper.examType === examType)
}

/**
 * Filter previous papers by year.
 */
export function filterPapersByYear(papers: PreviousPaper[], year: string): PreviousPaper[] {
  return papers.filter((paper) => paper.year === year)
}

/**
 * Filter previous papers by institution.
 */
export function filterPapersByInstitution(papers: PreviousPaper[], institution: string): PreviousPaper[] {
  return papers.filter((paper) => paper.institution === institution || paper.universityId === institution)
}

/**
 * Filter previous papers by session.
 */
export function filterPapersBySession(papers: PreviousPaper[], session: Session): PreviousPaper[] {
  return papers.filter((paper) => paper.session === session)
}

/**
 * Search previous papers across multiple fields.
 */
export function searchPapers(papers: PreviousPaper[], query: string): PreviousPaper[] {
  const search = query.trim().toLowerCase()
  if (!search) return papers

  return papers.filter((paper) => {
    const haystack = [
      paper.institution,
      paper.university,
      paper.universityName,
      paper.subject,
      paper.courseCode,
      paper.examType,
      paper.session,
      paper.year,
      paper.title,
      paper.course,
      paper.branch,
      paper.branchFull,
      paper.semester,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()

    return haystack.includes(search)
  })
}

/**
 * Get unique exam types from papers.
 */
export function getUniqueExamTypes(papers: PreviousPaper[]): ExamType[] {
  const set = new Set<ExamType>()
  for (const paper of papers) {
    if (paper.examType) set.add(paper.examType)
  }
  return Array.from(set).sort()
}

/**
 * Get unique years from papers.
 */
export function getUniqueYears(papers: PreviousPaper[]): string[] {
  const set = new Set<string>()
  for (const paper of papers) {
    if (paper.year) set.add(paper.year)
  }
  return Array.from(set).sort().reverse()
}

/**
 * Get unique institutions from papers.
 */
export function getUniqueInstitutions(papers: PreviousPaper[]): string[] {
  const set = new Set<string>()
  for (const paper of papers) {
    if (paper.institution) set.add(paper.institution)
    else if (paper.universityId) set.add(paper.universityId)
  }
  return Array.from(set).sort()
}

/**
 * Get unique sessions from papers.
 */
export function getUniqueSessions(papers: PreviousPaper[]): Session[] {
  const set = new Set<Session>()
  for (const paper of papers) {
    if (paper.session) set.add(paper.session)
  }
  return Array.from(set).sort()
}

/**
 * Get unique subjects from papers.
 */
export function getUniqueSubjects(papers: PreviousPaper[]): string[] {
  const set = new Set<string>()
  for (const paper of papers) {
    if (paper.subject) set.add(paper.subject)
  }
  return Array.from(set).sort()
}

/**
 * Apply all filters to papers.
 */
export function applyPaperFilters(
  papers: PreviousPaper[],
  filters: {
    search?: string
    institution?: string
    examType?: string
    session?: string
    year?: string
    subject?: string
  },
): PreviousPaper[] {
  let result = papers

  if (filters.search) {
    result = searchPapers(result, filters.search)
  }
  if (filters.institution) {
    result = filterPapersByInstitution(result, filters.institution)
  }
  if (filters.examType) {
    result = filterPapersByExamType(result, filters.examType as ExamType)
  }
  if (filters.session) {
    result = filterPapersBySession(result, filters.session)
  }
  if (filters.year) {
    result = filterPapersByYear(result, filters.year)
  }
  if (filters.subject) {
    result = filterPapersBySubjectId(result, filters.subject)
  }

  return result
}

// ---------------------------------------------------------------------------
// SEED DATA — Cryptography & Network Security papers
// Only real, source-backed RTMNU papers are included.
// No fabricated question content, page counts, or college papers.
// ---------------------------------------------------------------------------

export const SEED_PAPERS: PreviousPaper[] = [
  // ── Winter 2023 ──
  {
    isDemo: false,
    id: "rtmnu-deep-learning-winter-2023",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Deep Learning",
    subjectId: "deep-learning",
    year: "2023",
    title: "Deep Learning — Winter 2023 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE702T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-7-sem-deep-learning-2877-winter-2023.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-python-programming-winter-2023",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Python Programming",
    subjectId: "python-programming",
    year: "2023",
    title: "Python Programming — Winter 2023 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE704T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-7-sem-python-programming-2884-winter-2023.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-basics-dbms-winter-2023",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Basics of Database Management System",
    subjectId: "basics-dbms",
    year: "2023",
    title: "Basics of Database Management System — Winter 2023 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE704T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-basics-of-database-management-system-2886-winter-2023.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-mobile-computing-winter-2023",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Mobile Computing",
    subjectId: "mobile-computing",
    year: "2023",
    title: "Mobile Computing — Winter 2023 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE703T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-mobile-computing-2883-winter-2023.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-nlp-winter-2023",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Natural Language Processing",
    subjectId: "natural-language-processing",
    year: "2023",
    title: "Natural Language Processing — Winter 2023 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE703T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-natural-language-processing-2881-winter-2023.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-salesforce-winter-2023",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Salesforce Technology",
    subjectId: "salesforce-technology",
    year: "2023",
    title: "Salesforce Technology — Winter 2023 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE702T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-salesforce-technology-2880-winter-2023.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-cns-winter-2023",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Cryptography and Network Security",
    subjectId: "cryptography-network-security",
    year: "2023",
    title: "Cryptography & Network Security — Winter 2023 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE701T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-ct-comp-7-sem-cryptography-and-network-security-2876-winter-2023.pdf",
  },

  // ── Winter 2024 ──
  {
    isDemo: false,
    id: "rtmnu-basics-dbms-winter-2024",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Basics of Database Management System",
    subjectId: "basics-dbms",
    year: "2024",
    title: "Basics of Database Management System — Winter 2024 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE704T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-basics-of-database-management-system-2596-winter-2024.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-nlp-winter-2024",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Natural Language Processing",
    subjectId: "natural-language-processing",
    year: "2024",
    title: "Natural Language Processing — Winter 2024 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE703T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-natural-language-processing-2591-winter-2024.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-salesforce-winter-2024",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Salesforce Technology",
    subjectId: "salesforce-technology",
    year: "2024",
    title: "Salesforce Technology — Winter 2024 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE702T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-salesforce-technology-2590-winter-2024.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-cns-winter-2024",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Cryptography and Network Security",
    subjectId: "cryptography-network-security",
    year: "2024",
    title: "Cryptography & Network Security — Winter 2024 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Winter",
    courseCode: "BTECHCSE701T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-7-sem-cryptography-and-network-security-2586-winter-2024.pdf",
  },

  // ── Summer 2024 ──
  {
    isDemo: false,
    id: "rtmnu-basics-dbms-summer-2024",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Basics of Database Management System",
    subjectId: "basics-dbms",
    year: "2024",
    title: "Basics of Database Management System — Summer 2024 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Summer",
    courseCode: "BTECHCSE704T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-basics-of-database-management-system-2886-summer-2024.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-nlp-summer-2024",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Natural Language Processing",
    subjectId: "natural-language-processing",
    year: "2024",
    title: "Natural Language Processing — Summer 2024 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Summer",
    courseCode: "BTECHCSE703T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-natural-language-processing-2881-summer-2024.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-salesforce-summer-2024",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Salesforce Technology",
    subjectId: "salesforce-technology",
    year: "2024",
    title: "Salesforce Technology — Summer 2024 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Summer",
    courseCode: "BTECHCSE702T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-salesforce-technology-2880-summer-2024.pdf",
  },

  // ── Summer 2025 ──
  {
    isDemo: false,
    id: "rtmnu-basics-dbms-summer-2025",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Basics of Database Management System",
    subjectId: "basics-dbms",
    year: "2025",
    title: "Basics of Database Management System — Summer 2025 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Summer",
    courseCode: "BTECHCSE704T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-basics-of-database-management-system-2596-summer-2025.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-nlp-summer-2025",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Natural Language Processing",
    subjectId: "natural-language-processing",
    year: "2025",
    title: "Natural Language Processing — Summer 2025 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Summer",
    courseCode: "BTECHCSE703T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-natural-language-processing-2591-summer-2025.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-salesforce-summer-2025",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Salesforce Technology",
    subjectId: "salesforce-technology",
    year: "2025",
    title: "Salesforce Technology — Summer 2025 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Summer",
    courseCode: "BTECHCSE702T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-salesforce-technology-2590-summer-2025.pdf",
  },
  {
    isDemo: false,
    id: "rtmnu-cns-summer-2025",
    universityId: "rtmnu",
    universityName: "Rashtrasant Tukadoji Maharaj Nagpur University",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    branchFull: "Computer Science and Engineering",
    semester: "7",
    subject: "Cryptography and Network Security",
    subjectId: "cryptography-network-security",
    year: "2025",
    title: "Cryptography & Network Security — Summer 2025 End Semester Examination",
    pages: 0,
    questionCount: 0,
    preview: [],
    institution: "RTMNU",
    institutionType: "University",
    university: "Rashtrasant Tukadoji Maharaj Nagpur University",
    examType: "University Examination",
    session: "Summer",
    courseCode: "BTECHCSE701T",
    totalMarks: 0,
    scheme: "CBCS",
    verified: false,
    sourceName: "RTMNUOnline third-party archive",
    verificationNote: "PDF accessible at source — question content not yet imported",
    sourceUrl: "https://www.rtmnuonline.com/papers/btech-cse-it-7-sem-cryptography-and-network-security-2586-summer-2025.pdf",
  },
]

/**
 * Get all seed papers (source-backed RTMNU papers).
 */
export function getAllSeedPapers(): PreviousPaper[] {
  return SEED_PAPERS
}
