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
  createdAt: string
  updatedAt: string
  usageCount: number
  teacherNotes: string
  usageHistory: UsageEntry[]
  recentEdits: EditEntry[]
}

export interface QuestionFiltersState {
  search: string
  subject: string
  unit: string
  bloomLevel: string
  difficulty: string
  type: string
  status: string
}

export const EMPTY_FILTERS: QuestionFiltersState = {
  search: "",
  subject: "",
  unit: "",
  bloomLevel: "",
  difficulty: "",
  type: "",
  status: "",
}

export interface SubjectOption {
  value: string
  label: string
  units: string[]
}

export const SUBJECTS: SubjectOption[] = [
  {
    value: "data-structures",
    label: "Data Structures",
    units: [
      "Arrays & Linked Lists",
      "Stacks & Queues",
      "Trees & Heaps",
      "Graphs",
      "Sorting & Searching",
      "Hashing",
    ],
  },
  {
    value: "operating-systems",
    label: "Operating Systems",
    units: [
      "Processes & Threads",
      "CPU Scheduling",
      "Memory Management",
      "File Systems",
      "Deadlocks",
      "Concurrency & IPC",
    ],
  },
  {
    value: "dbms",
    label: "Database Management Systems",
    units: [
      "ER & Relational Model",
      "SQL & Query Processing",
      "Normalization",
      "Transactions",
      "Concurrency Control",
      "Indexing & Storage",
    ],
  },
  {
    value: "computer-networks",
    label: "Computer Networks",
    units: [
      "Physical & Data Link Layer",
      "Network Layer",
      "Transport Layer",
      "Application Layer",
      "Routing Algorithms",
      "Network Security",
    ],
  },
]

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
    if (!search) return true

    const haystack = [
      question.text,
      question.modelAnswer,
      subjectLabel(question.subject),
      question.unit,
      question.co,
      question.source,
      question.keywords.join(" "),
    ]
      .join(" ")
      .toLowerCase()

    return haystack.includes(search)
  })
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

export interface PreviousPaper {
  id: string
  title: string
  university: string
  branch: string
  subject: string
  semester: string
  year: string
  pages: number
  updatedAt: string
}

export interface PaperSearchCriteria {
  university: string
  branch: string
  semester: string
  subject: string
  year: string
}

export const EMPTY_PAPER_SEARCH: PaperSearchCriteria = {
  university: "",
  branch: "",
  semester: "",
  subject: "",
  year: "",
}

export const PAPER_SEARCH_UNIVERSITIES = [
  { value: "anna-university", label: "Anna University" },
  { value: "vit", label: "VIT Vellore" },
  { value: "srm", label: "SRM Institute" },
  { value: "iit-madras", label: "IIT Madras" },
  { value: "delhi-university", label: "Delhi University" },
]

export const PAPER_SEARCH_BRANCHES = [
  { value: "computer-science", label: "Computer Science" },
  { value: "information-technology", label: "Information Technology" },
  { value: "electronics-communication", label: "Electronics & Communication" },
  { value: "mechanical-engineering", label: "Mechanical Engineering" },
  { value: "electrical-engineering", label: "Electrical Engineering" },
]

export const PAPER_SEARCH_SEMESTERS = Array.from({ length: 8 }, (_, index) => ({
  value: `Semester ${index + 1}`,
  label: `Semester ${index + 1}`,
}))

export const PAPER_SEARCH_YEARS = ["2022", "2023", "2024", "2025", "2026"].map((year) => ({
  value: year,
  label: year,
}))

export const MOCK_PREVIOUS_PAPERS: PreviousPaper[] = [
  {
    id: "pp-1",
    title: "Data Structures – Mid Semester I",
    university: "anna-university",
    branch: "computer-science",
    subject: "data-structures",
    semester: "Semester 3",
    year: "2024",
    pages: 4,
    updatedAt: "2026-05-14",
  },
  {
    id: "pp-2",
    title: "Data Structures – End Semester",
    university: "vit",
    branch: "computer-science",
    subject: "data-structures",
    semester: "Semester 3",
    year: "2023",
    pages: 8,
    updatedAt: "2026-04-02",
  },
  {
    id: "pp-3",
    title: "Operating Systems – End Semester",
    university: "srm",
    branch: "information-technology",
    subject: "operating-systems",
    semester: "Semester 4",
    year: "2023",
    pages: 7,
    updatedAt: "2026-03-18",
  },
  {
    id: "pp-4",
    title: "DBMS – Mid Semester I",
    university: "anna-university",
    branch: "computer-science",
    subject: "dbms",
    semester: "Semester 4",
    year: "2025",
    pages: 5,
    updatedAt: "2026-05-20",
  },
  {
    id: "pp-5",
    title: "Computer Networks – Mid Semester II",
    university: "vit",
    branch: "electronics-communication",
    subject: "computer-networks",
    semester: "Semester 5",
    year: "2024",
    pages: 6,
    updatedAt: "2026-04-25",
  },
  {
    id: "pp-6",
    title: "Operating Systems – Mid Semester I",
    university: "anna-university",
    branch: "information-technology",
    subject: "operating-systems",
    semester: "Semester 4",
    year: "2025",
    pages: 4,
    updatedAt: "2026-05-10",
  },
]

export function filterPreviousPapers(papers: PreviousPaper[], criteria: PaperSearchCriteria) {
  return papers.filter((paper) => {
    if (criteria.university && paper.university !== criteria.university) return false
    if (criteria.branch && paper.branch !== criteria.branch) return false
    if (criteria.semester && paper.semester !== criteria.semester) return false
    if (criteria.subject && paper.subject !== criteria.subject) return false
    if (criteria.year && paper.year !== criteria.year) return false
    return true
  })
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

export const SEED_QUESTIONS: Question[] = [
  {
    id: "q-001",
    verificationStatus: "verified",
    text: "Explain the difference between an array and a linked list. When would you prefer one over the other?",
    modelAnswer:
      "An array stores elements in contiguous memory locations with constant-time index access, while a linked list stores elements in nodes connected by pointers, enabling O(1) insertion/deletion at known positions. Prefer arrays for random access and cache-friendly iteration; prefer linked lists for frequent insertions or deletions and when the size is unpredictable.",
    subject: "data-structures",
    unit: "Arrays & Linked Lists",
    bloomLevel: "understand",
    difficulty: "easy",
    marks: 4,
    type: "short-answer",
    status: "ready",
    co: "CO1",
    keywords: ["array", "linked list", "memory"],
    source: "DS Paper 2024",
    createdAt: "2026-01-14",
    updatedAt: "2026-03-02",
    usageCount: 6,
    teacherNotes: "Watch for students confusing cache locality with logical adjacency.",
    usageHistory: [
      { id: "u-1", paper: "Mid-Sem 1 · 2026", date: "2026-03-02" },
      { id: "u-2", paper: "Practice Set A", date: "2026-02-18" },
    ],
    recentEdits: [
      { id: "e-1", action: "Updated model answer", date: "2026-03-02" },
      { id: "e-2", action: "Question created", date: "2026-01-14" },
    ],
  },
  {
    id: "q-002",
    verificationStatus: "verified",
    text: "Trace the push and pop operations on a stack for the sequence 5, 3, 8 and show the resulting stack state after each operation.",
    modelAnswer:
      "Start empty. push(5) -> [5]. push(3) -> [5, 3]. push(8) -> [5, 3, 8]. pop() -> returns 8, stack [5, 3]. The stack follows LIFO: the last pushed element is the first to be removed.",
    subject: "data-structures",
    unit: "Stacks & Queues",
    bloomLevel: "apply",
    difficulty: "easy",
    marks: 2,
    type: "short-answer",
    status: "ready",
    co: "CO2",
    keywords: ["stack", "LIFO", "push", "pop"],
    source: "DS Paper 2024",
    createdAt: "2026-01-14",
    updatedAt: "2026-01-14",
    usageCount: 4,
    teacherNotes: "",
    usageHistory: [{ id: "u-3", paper: "Mid-Sem 1 · 2026", date: "2026-03-02" }],
    recentEdits: [{ id: "e-3", action: "Question created", date: "2026-01-14" }],
  },
  {
    id: "q-003",
    verificationStatus: "verified",
    text: "Write an algorithm to perform an in-order traversal of a binary tree and illustrate it on a sample tree of your choice.",
    modelAnswer:
      "In-order traversal visits the left subtree, then the root, then the right subtree. Recursive pseudocode: inorder(node) { if node == null return; inorder(node.left); visit(node); inorder(node.right); }. For a sample tree with root 10, left 5, right 20, the output is 5, 10, 20. In a BST this yields elements in sorted order.",
    subject: "data-structures",
    unit: "Trees & Heaps",
    bloomLevel: "apply",
    difficulty: "medium",
    marks: 6,
    type: "long-answer",
    status: "ready",
    co: "CO3",
    keywords: ["binary tree", "traversal", "in-order"],
    source: "DS Paper 2023",
    createdAt: "2026-01-20",
    updatedAt: "2026-03-10",
    usageCount: 9,
    teacherNotes: "Ask students to also compute the traversal for a skewed tree.",
    usageHistory: [
      { id: "u-4", paper: "End-Sem 2025", date: "2026-04-15" },
      { id: "u-5", paper: "Mid-Sem 1 · 2026", date: "2026-03-02" },
      { id: "u-6", paper: "Practice Set A", date: "2026-02-18" },
    ],
    recentEdits: [
      { id: "e-4", action: "Marks changed from 5 to 6", date: "2026-03-10" },
      { id: "e-5", action: "Question created", date: "2026-01-20" },
    ],
  },
  {
    id: "q-004",
    verificationStatus: "verified",
    text: "Analyse the worst-case time complexity of bubble sort and compare it with quicksort on a nearly sorted input.",
    modelAnswer:
      "Bubble sort is O(n^2) in the worst and average case, but O(n) on an already sorted array with an early-exit flag. Quicksort is O(n log n) average but O(n^2) worst-case when pivoting poorly. On a nearly sorted input, an optimized bubble sort and quicksort with a good pivot both perform well; insertion sort is often fastest in practice.",
    subject: "data-structures",
    unit: "Sorting & Searching",
    bloomLevel: "analyze",
    difficulty: "medium",
    marks: 6,
    type: "long-answer",
    status: "ready",
    co: "CO4",
    keywords: ["bubble sort", "quicksort", "complexity"],
    source: "DS Paper 2023",
    createdAt: "2026-02-02",
    updatedAt: "2026-02-02",
    usageCount: 3,
    teacherNotes: "",
    usageHistory: [{ id: "u-7", paper: "End-Sem 2025", date: "2026-04-15" }],
    recentEdits: [{ id: "e-6", action: "Question created", date: "2026-02-02" }],
  },
  {
    id: "q-005",
    verificationStatus: "pending",
    text: "Design an AVL tree and demonstrate how left and right rotations restore balance after insertion.",
    modelAnswer:
      "An AVL tree is a height-balanced BST where every node keeps balance factor (height left - height right) in {-1, 0, 1}. After an insertion, rebalance the first unbalanced node using one of four rotations: LL (right rotate), RR (left rotate), LR (left-right), RL (right-left). Each rotation runs in O(1) time and maintains O(log n) height.",
    subject: "data-structures",
    unit: "Trees & Heaps",
    bloomLevel: "create",
    difficulty: "hard",
    marks: 8,
    type: "long-answer",
    status: "draft",
    co: "CO3",
    keywords: ["AVL", "rotation", "balanced tree"],
    source: "DS Paper 2022",
    createdAt: "2026-02-10",
    updatedAt: "2026-02-10",
    usageCount: 1,
    teacherNotes: "Require a labelled figure; deduct for missing rotation steps.",
    usageHistory: [],
    recentEdits: [{ id: "e-7", action: "Question created", date: "2026-02-10" }],
  },
  {
    id: "q-006",
    verificationStatus: "verified",
    text: "What is a collision in hashing? Describe open addressing with linear probing, including its main drawback.",
    modelAnswer:
      "A collision occurs when two distinct keys hash to the same slot. Open addressing resolves collisions by probing for the next free slot. Linear probing checks slots sequentially (index + 1, + 2, ...). Its main drawback is primary clustering, where contiguous occupied slots grow, degrading search performance toward O(n).",
    subject: "data-structures",
    unit: "Hashing",
    bloomLevel: "understand",
    difficulty: "medium",
    marks: 4,
    type: "short-answer",
    status: "ready",
    co: "CO5",
    keywords: ["hashing", "collision", "linear probing"],
    source: "DS Paper 2024",
    createdAt: "2026-02-15",
    updatedAt: "2026-02-15",
    usageCount: 2,
    teacherNotes: "",
    usageHistory: [{ id: "u-8", paper: "Practice Set B", date: "2026-05-01" }],
    recentEdits: [{ id: "e-8", action: "Question created", date: "2026-02-15" }],
  },
  {
    id: "q-007",
    verificationStatus: "verified",
    text: "Which data structure follows the FIFO (First-In-First-Out) principle?",
    modelAnswer:
      "A queue. Elements are added at the rear and removed from the front, so the first element enqueued is the first to be dequeued.",
    subject: "data-structures",
    unit: "Stacks & Queues",
    bloomLevel: "remember",
    difficulty: "easy",
    marks: 1,
    type: "mcq",
    status: "ready",
    co: "CO2",
    keywords: ["queue", "FIFO"],
    source: "DS Paper 2024",
    createdAt: "2026-02-20",
    updatedAt: "2026-02-20",
    usageCount: 12,
    teacherNotes: "",
    usageHistory: [
      { id: "u-9", paper: "Mid-Sem 2 · 2026", date: "2026-05-20" },
      { id: "u-10", paper: "Practice Set B", date: "2026-05-01" },
      { id: "u-11", paper: "End-Sem 2025", date: "2026-04-15" },
    ],
    recentEdits: [{ id: "e-9", action: "Question created", date: "2026-02-20" }],
  },
  {
    id: "q-008",
    verificationStatus: "verified",
    text: "Compare pre-emptive and non-pre-emptive CPU scheduling with a suitable example for each.",
    modelAnswer:
      "In pre-emptive scheduling the CPU can be taken away from a running process before it finishes (e.g. Round Robin, priority-based pre-emption), giving better responsiveness but added context-switch overhead. In non-pre-emptive scheduling a process runs until it blocks or terminates (e.g. FCFS, SJF), with lower overhead but potentially poor latency.",
    subject: "operating-systems",
    unit: "CPU Scheduling",
    bloomLevel: "analyze",
    difficulty: "medium",
    marks: 4,
    type: "short-answer",
    status: "ready",
    co: "CO2",
    keywords: ["scheduling", "pre-emptive", "CPU"],
    source: "OS Paper 2023",
    createdAt: "2026-03-05",
    updatedAt: "2026-03-05",
    usageCount: 5,
    teacherNotes: "",
    usageHistory: [
      { id: "u-12", paper: "Mid-Sem 2 · 2026", date: "2026-05-20" },
      { id: "u-13", paper: "Practice Set A", date: "2026-02-18" },
    ],
    recentEdits: [{ id: "e-10", action: "Question created", date: "2026-03-05" }],
  },
  {
    id: "q-009",
    verificationStatus: "pending",
    text: "State the four necessary conditions for deadlock and explain how the Banker's algorithm helps prevent it.",
    modelAnswer:
      "The four conditions are mutual exclusion, hold-and-wait, no pre-emption, and circular wait. The Banker's algorithm prevents deadlock by ensuring the system never enters an unsafe state: before granting a request it simulates allocation and verifies that every process can eventually reach its maximum claim.",
    subject: "operating-systems",
    unit: "Deadlocks",
    bloomLevel: "evaluate",
    difficulty: "hard",
    marks: 8,
    type: "long-answer",
    status: "draft",
    co: "CO4",
    keywords: ["deadlock", "bankers algorithm", "safety"],
    source: "OS Paper 2022",
    createdAt: "2026-03-12",
    updatedAt: "2026-03-12",
    usageCount: 0,
    teacherNotes: "",
    usageHistory: [],
    recentEdits: [{ id: "e-11", action: "Question created", date: "2026-03-12" }],
  },
  {
    id: "q-010",
    verificationStatus: "verified",
    text: "Normalize the given relation to 3NF and justify each decomposition step.",
    modelAnswer:
      "First verify 1NF (atomic values), then remove partial dependencies to reach 2NF, and finally remove transitive dependencies to reach 3NF. Each decomposition keeps functional dependencies and produces lossless joins. Show the relation schema before and after with functional dependencies listed at each stage.",
    subject: "dbms",
    unit: "Normalization",
    bloomLevel: "apply",
    difficulty: "hard",
    marks: 8,
    type: "long-answer",
    status: "ready",
    co: "CO3",
    keywords: ["normalization", "3NF", "functional dependency"],
    source: "DBMS Paper 2023",
    createdAt: "2026-03-20",
    updatedAt: "2026-04-02",
    usageCount: 7,
    teacherNotes: "Provide the sample relation in the paper; students rarely justify 2NF fully.",
    usageHistory: [
      { id: "u-14", paper: "End-Sem 2025", date: "2026-04-15" },
      { id: "u-15", paper: "Practice Set B", date: "2026-05-01" },
    ],
    recentEdits: [
      { id: "e-12", action: "Clarified question wording", date: "2026-04-02" },
      { id: "e-13", action: "Question created", date: "2026-03-20" },
    ],
  },
  {
    id: "q-011",
    verificationStatus: "needs-review",
    text: "A binary search tree always guarantees O(log n) search time in the worst case.",
    modelAnswer:
      "False. A BST only guarantees O(log n) search when it remains balanced. If insertions are ordered (e.g. 1, 2, 3, ...), the tree degenerates into a linked list and search becomes O(n) in the worst case.",
    subject: "data-structures",
    unit: "Trees & Heaps",
    bloomLevel: "evaluate",
    difficulty: "easy",
    marks: 1,
    type: "true-false",
    status: "archived",
    co: "CO3",
    keywords: ["BST", "complexity"],
    source: "DS Paper 2022",
    createdAt: "2026-04-05",
    updatedAt: "2026-06-01",
    usageCount: 3,
    teacherNotes: "Archived — wording overlaps with question q-003 coverage.",
    usageHistory: [{ id: "u-16", paper: "Mid-Sem 1 · 2026", date: "2026-03-02" }],
    recentEdits: [
      { id: "e-14", action: "Archived question", date: "2026-06-01" },
      { id: "e-15", action: "Question created", date: "2026-04-05" },
    ],
  },
  {
    id: "q-012",
    verificationStatus: "pending",
    text: "The time complexity of accessing an element in a balanced binary search tree is ______.",
    modelAnswer:
      "O(log n). Because a balanced BST keeps its height logarithmic in the number of nodes, each lookup compares at most O(log n) nodes.",
    subject: "data-structures",
    unit: "Trees & Heaps",
    bloomLevel: "remember",
    difficulty: "easy",
    marks: 1,
    type: "fill-blank",
    status: "ready",
    co: "CO3",
    keywords: ["BST", "complexity", "access"],
    source: "DS Paper 2024",
    createdAt: "2026-04-10",
    updatedAt: "2026-04-10",
    usageCount: 1,
    teacherNotes: "",
    usageHistory: [],
    recentEdits: [{ id: "e-16", action: "Question created", date: "2026-04-10" }],
  },
]
