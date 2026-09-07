/**
 * Central academic subject data for PaperFlow.
 *
 * This is the SINGLE SOURCE OF TRUTH for all subject definitions.
 * Every other file that needs subject data should import from here.
 *
 * The data structure is designed to be extensible for different
 * universities, branches, and schemes.
 *
 * IMPORTANT: Subject codes and semester placements for subjects
 * beyond the existing 6 are PLACEHOLDER data pending official
 * RTMNU CSE syllabus verification.
 *
 * Semester 7 subjects have been populated from the official RTMNU
 * "7th Sem Syllabus CSE_compressed.pdf" (C.B.C.S. scheme).
 */

import {
  type Semester7Subject,
  SEMESTER_7_SUBJECTS,
} from "./semester-7-syllabus"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SubjectCategory =
  | "core"
  | "professional-core"
  | "professional-elective"
  | "open-elective"
  | "mathematics"
  | "basic-sciences"
  | "humanities"
  | "practical"
  | "project"

export interface AcademicSubject {
  id: string
  name: string
  code: string
  category: SubjectCategory
  year: number
  semester: number
  units: string[]
  /** Optional detailed syllabus data (populated for Semester 7 from RTMNU PDF) */
  syllabus?: Semester7Subject
}

export interface SemesterInfo {
  year: number
  semester: number
  label: string
  subjects: AcademicSubject[]
}

export interface YearInfo {
  year: number
  label: string
  semesters: SemesterInfo[]
}

export interface AcademicScheme {
  id: string
  university: string
  branch: string
  years: YearInfo[]
}

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function sem(
  year: number,
  semester: number,
  subjects: AcademicSubject[],
): SemesterInfo {
  return {
    year,
    semester,
    label: `Semester ${semester}`,
    subjects,
  }
}

// ---------------------------------------------------------------------------
// CSE Subjects — Existing (verified placement)
//
// These 6 subjects already exist in the question bank seed data.
// Their year/semester placement below is based on typical CSE programs.
// The exact RTMNU placement should be verified against the official scheme.
// ---------------------------------------------------------------------------

const EXISTING_SUBJECTS: AcademicSubject[] = [
  {
    id: "data-structures",
    name: "Data Structures",
    code: "CS301",
    category: "core",
    year: 2,
    semester: 3,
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
    id: "operating-systems",
    name: "Operating Systems",
    code: "CS401",
    category: "core",
    year: 3,
    semester: 5,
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
    id: "dbms",
    name: "Database Management Systems",
    code: "CS402",
    category: "core",
    year: 3,
    semester: 5,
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
    id: "computer-networks",
    name: "Computer Networks",
    code: "CS403",
    category: "core",
    year: 3,
    semester: 6,
    units: [
      "Physical & Data Link Layer",
      "Network Layer",
      "Transport Layer",
      "Application Layer",
      "Routing Algorithms",
      "Network Security",
    ],
  },
  {
    id: "software-engineering",
    name: "Software Engineering",
    code: "CS501",
    category: "core",
    year: 4,
    semester: 7,
    units: [
      "Software Process Models",
      "Requirements Engineering",
      "Design & Architecture",
      "Implementation & Refactoring",
      "Software Testing",
      "Project Management & DevOps",
    ],
  },
  {
    id: "cryptography-network-security",
    name: "Cryptography and Network Security",
    code: "BTECHCSE701T",
    category: "professional-elective",
    year: 4,
    semester: 7,
    units: [
      "Introduction to Cryptography",
      "Symmetric Key Cryptography",
      "Asymmetric Key Cryptography",
      "Message Integrity and Authentication",
      "Network Security",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "cryptography-network-security"),
  },
]

// ---------------------------------------------------------------------------
// Placeholder subjects — PENDING official RTMNU CSE syllabus verification
//
// These are common CSE subjects placed in typical semesters.
// The exact names, codes, and semester assignments MUST be verified
// against the official RTMNU CSE scheme before use in production.
// ---------------------------------------------------------------------------

const PLACEHOLDER_SUBJECTS: AcademicSubject[] = [
  // ── Year 1, Semester 1 ──
  {
    id: "engineering-mathematics-1",
    name: "Engineering Mathematics – I",
    code: "MA101",
    category: "mathematics",
    year: 1,
    semester: 1,
    units: ["Matrices", "Differential Calculus", "Integral Calculus", "Vector Calculus"],
  },
  {
    id: "engineering-physics",
    name: "Engineering Physics",
    code: "PH101",
    category: "basic-sciences",
    year: 1,
    semester: 1,
    units: ["Optics", "Quantum Mechanics", "Solid State Physics", "Electromagnetic Theory"],
  },
  {
    id: "engineering-chemistry",
    name: "Engineering Chemistry",
    code: "CH101",
    category: "basic-sciences",
    year: 1,
    semester: 1,
    units: ["Water Technology", "Polymers", "Energy Sources", "Corrosion & Prevention"],
  },
  {
    id: "programming-for-problem-solving",
    name: "Programming for Problem Solving",
    code: "CS101",
    category: "core",
    year: 1,
    semester: 1,
    units: ["C Basics", "Control Flow", "Arrays & Strings", "Functions", "Pointers", "File Handling"],
  },

  // ── Year 1, Semester 2 ──
  {
    id: "engineering-mathematics-2",
    name: "Engineering Mathematics – II",
    code: "MA201",
    category: "mathematics",
    year: 1,
    semester: 2,
    units: ["Differential Equations", "Laplace Transforms", "Fourier Series", "Complex Analysis"],
  },
  {
    id: "basic-electrical-engineering",
    name: "Basic Electrical Engineering",
    code: "EE201",
    category: "basic-sciences",
    year: 1,
    semester: 2,
    units: ["DC Circuits", "AC Circuits", "Transformers", "DC Machines"],
  },
  {
    id: "engineering-graphics",
    name: "Engineering Graphics",
    code: "ME201",
    category: "basic-sciences",
    year: 1,
    semester: 2,
    units: ["Projections", "Sections", "Development of Surfaces", "Isometric Views"],
  },
  {
    id: "communication-skills",
    name: "Communication Skills",
    code: "HS201",
    category: "humanities",
    year: 1,
    semester: 2,
    units: ["Technical Writing", "Presentation Skills", "Group Communication", "Professional Ethics"],
  },

  // ── Year 2, Semester 3 ──
  {
    id: "discrete-mathematics",
    name: "Discrete Mathematics",
    code: "MA301",
    category: "mathematics",
    year: 2,
    semester: 3,
    units: ["Set Theory", "Logic & Proofs", "Combinatorics", "Graph Theory", "Algebraic Structures"],
  },
  {
    id: "digital-logic",
    name: "Digital Logic & Computer Architecture",
    code: "CS302",
    category: "core",
    year: 2,
    semester: 3,
    units: ["Boolean Algebra", "Combinational Circuits", "Sequential Circuits", "CPU Architecture"],
  },
  {
    id: "object-oriented-programming",
    name: "Object-Oriented Programming",
    code: "CS303",
    category: "core",
    year: 2,
    semester: 3,
    units: ["Classes & Objects", "Inheritance", "Polymorphism", "Templates", "STL"],
  },
  {
    id: "linear-algebra",
    name: "Linear Algebra & Applications",
    code: "MA302",
    category: "mathematics",
    year: 2,
    semester: 3,
    units: ["Vector Spaces", "Eigenvalues", "Matrix Decomposition", "Linear Transformations"],
  },

  // ── Year 2, Semester 4 ──
  {
    id: "analysis-of-algorithms",
    name: "Analysis of Algorithms",
    code: "CS404",
    category: "core",
    year: 2,
    semester: 4,
    units: ["Asymptotic Analysis", "Divide & Conquer", "Greedy Methods", "Dynamic Programming", "NP-Completeness"],
  },
  {
    id: "automata-theory",
    name: "Theory of Computation & Automata",
    code: "CS405",
    category: "core",
    year: 2,
    semester: 4,
    units: ["Finite Automata", "Context-Free Grammars", "Turing Machines", "Computability"],
  },
  {
    id: "microprocessor",
    name: "Microprocessor & Interface",
    code: "CS406",
    category: "core",
    year: 2,
    semester: 4,
    units: ["8086 Architecture", "Assembly Programming", "Interrupts", "Interfacing I/O"],
  },
  {
    id: "probability-statistics",
    name: "Probability & Statistics",
    code: "MA401",
    category: "mathematics",
    year: 2,
    semester: 4,
    units: ["Random Variables", "Distributions", "Hypothesis Testing", "Regression"],
  },

  // ── Year 3, Semester 5 ──
  {
    id: "compiler-design",
    name: "Compiler Design",
    code: "CS503",
    category: "core",
    year: 3,
    semester: 5,
    units: ["Lexical Analysis", "Parsing", "Syntax-Directed Translation", "Code Optimization"],
  },
  {
    id: "computer-organization",
    name: "Computer Organization & Architecture",
    code: "CS504",
    category: "core",
    year: 3,
    semester: 5,
    units: ["Instruction Set Architecture", "Pipeline", "Memory Hierarchy", "I/O Systems"],
  },

  // ── Year 3, Semester 6 ──
  {
    id: "web-technologies",
    name: "Web Technologies",
    code: "CS601",
    category: "professional-core",
    year: 3,
    semester: 6,
    units: ["HTML & CSS", "JavaScript", "Server-Side Programming", "REST APIs"],
  },
  {
    id: "machine-learning",
    name: "Machine Learning",
    code: "CS602",
    category: "professional-elective",
    year: 3,
    semester: 6,
    units: ["Supervised Learning", "Unsupervised Learning", "Neural Networks", "Model Evaluation"],
  },
  {
    id: "artificial-intelligence",
    name: "Artificial Intelligence",
    code: "CS603",
    category: "professional-elective",
    year: 3,
    semester: 6,
    units: ["Search Algorithms", "Knowledge Representation", "Planning", "NLP"],
  },
  {
    id: "information-security",
    name: "Information Security",
    code: "CS604",
    category: "professional-core",
    year: 3,
    semester: 6,
    units: ["Cryptography Fundamentals", "Network Security", "Security Protocols", "Digital Forensics"],
  },

  // ── Year 4, Semester 7 (from RTMNU C.B.C.S. PDF) ──
  {
    id: "cryptography-network-security-lab",
    name: "Cryptography and Network Security Lab",
    code: "BTECHCSE701P",
    category: "practical",
    year: 4,
    semester: 7,
    units: ["Practical Exercises"],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "cryptography-network-security-lab"),
  },
  {
    id: "deep-learning",
    name: "Deep Learning",
    code: "BTECHCSE702T",
    category: "professional-elective",
    year: 4,
    semester: 7,
    units: [
      "Basics of Deep Learning",
      "Training of Feedforward Neural Network",
      "Optimization and Regularization",
      "Convolution Neural Network (CNN)",
      "Recurrent Neural Network (RNN)",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "deep-learning"),
  },
  {
    id: "optimization-technique",
    name: "Optimization Technique",
    code: "BTECHCSE702T",
    category: "professional-elective",
    year: 4,
    semester: 7,
    units: [
      "Introduction to Operation Research",
      "Dynamic Programming and Sequencing Models",
      "Project Management",
      "Queuing Models",
      "Inventory Models",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "optimization-technique"),
  },
  {
    id: "gaming-architecture",
    name: "Gaming Architecture",
    code: "BTECHCSE702T",
    category: "professional-elective",
    year: 4,
    semester: 7,
    units: [
      "3D Graphics for Game Programming",
      "Game Engine Design",
      "Game Programming",
      "Gaming Platforms and Frameworks",
      "Game Resources and Development",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "gaming-architecture"),
  },
  {
    id: "salesforce-technology",
    name: "Salesforce Technology",
    code: "BTECHCSE702T",
    category: "professional-elective",
    year: 4,
    semester: 7,
    units: [
      "Introduction to Salesforce",
      "Data Management and Automation",
      "Apex Programming",
      "Salesforce Security and Automation",
      "Advanced Salesforce Development",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "salesforce-technology"),
  },
  {
    id: "natural-language-processing",
    name: "Natural Language Processing",
    code: "BTECHCSE703T",
    category: "professional-elective",
    year: 4,
    semester: 7,
    units: [
      "Introduction to NLP",
      "Language Models and Text Classification",
      "Information Retrieval and Extraction",
      "Syntactic and Semantic Analysis",
      "Advanced Topics in NLP",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "natural-language-processing"),
  },
  {
    id: "big-data-analytics",
    name: "Big Data Analytics",
    code: "BTECHCSE703T",
    category: "professional-elective",
    year: 4,
    semester: 7,
    units: [
      "Introduction to Big Data",
      "Big Data Analytics Tools and Technologies",
      "Hadoop Foundation for Analytics",
      "MapReduce and YARN Framework",
      "NoSQL Databases",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "big-data-analytics"),
  },
  {
    id: "mobile-computing",
    name: "Mobile Computing",
    code: "BTECHCSE703T",
    category: "professional-elective",
    year: 4,
    semester: 7,
    units: [
      "Introduction to Mobile Computing",
      "GSM System",
      "Wireless LAN",
      "Mobile Network Layer",
      "Mobile Transport Layer",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "mobile-computing"),
  },
  {
    id: "python-programming",
    name: "Python Programming",
    code: "BTECHCSE704T",
    category: "open-elective",
    year: 4,
    semester: 7,
    units: [
      "Introduction to Python Programming",
      "Object-Oriented Programming in Python",
      "Python Libraries for Data Analysis",
      "Web Development with Flask",
      "Introduction to Machine Learning with Python",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "python-programming"),
  },
  {
    id: "java-programming",
    name: "Java Programming",
    code: "BTECHCSE704T",
    category: "open-elective",
    year: 4,
    semester: 7,
    units: [
      "Introduction to Java Programming",
      "Java Programming Constructs",
      "Object-Oriented Programming Concepts in Java",
      "Handling Exceptions in Java",
      "Input/Output Techniques in Java",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "java-programming"),
  },
  {
    id: "basics-dbms",
    name: "Basics of Database Management System",
    code: "BTECHCSE704T",
    category: "open-elective",
    year: 4,
    semester: 7,
    units: [
      "Introduction to DBMS",
      "File Organizations and Indexing",
      "Normalization",
      "Database Transaction Processing",
      "SQL Concepts",
    ],
    syllabus: SEMESTER_7_SUBJECTS.find((s) => s.id === "basics-dbms"),
  },

  // ── Year 4, Semester 8 ──
  {
    id: "deep-learning",
    name: "Deep Learning",
    code: "CS801",
    category: "professional-elective",
    year: 4,
    semester: 8,
    units: ["Neural Network Architectures", "CNN", "RNN", "Generative Models"],
  },
  {
    id: "natural-language-processing",
    name: "Natural Language Processing",
    code: "CS802",
    category: "professional-elective",
    year: 4,
    semester: 8,
    units: ["Text Processing", "Language Models", "Sentiment Analysis", "Transformers"],
  },
  {
    id: "devops",
    name: "DevOps & Software Deployment",
    code: "CS803",
    category: "professional-core",
    year: 4,
    semester: 8,
    units: ["CI/CD", "Docker & Kubernetes", "Infrastructure as Code", "Monitoring"],
  },
]

// ---------------------------------------------------------------------------
// Complete CSE Academic Scheme
// ---------------------------------------------------------------------------

function buildCseScheme(): AcademicScheme {
  const allSubjects = [...EXISTING_SUBJECTS, ...PLACEHOLDER_SUBJECTS]

  const yearSemMap = new Map<string, AcademicSubject[]>()
  for (const subject of allSubjects) {
    const key = `${subject.year}-${subject.semester}`
    const list = yearSemMap.get(key) ?? []
    list.push(subject)
    yearSemMap.set(key, list)
  }

  const years: YearInfo[] = [1, 2, 3, 4].map((year) => ({
    year,
    label: `${ordinal(year)} Year`,
    semesters: [1, 2].map((semester) => {
      const globalSem = (year - 1) * 2 + semester
      return sem(year, globalSem, yearSemMap.get(`${year}-${globalSem}`) ?? [])
    }),
  }))

  return {
    id: "rtmnu-cse",
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    years,
  }
}

function ordinal(n: number): string {
  if (n === 1) return "1st"
  if (n === 2) return "2nd"
  if (n === 3) return "3rd"
  return `${n}th`
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export const CSE_SCHEME = buildCseScheme()

/**
 * All subjects across all years/semesters, flattened.
 * This is the canonical list — use this instead of maintaining a separate array.
 */
export const ALL_SUBJECTS: AcademicSubject[] = CSE_SCHEME.years.flatMap((y) =>
  y.semesters.flatMap((s) => s.subjects),
)

/**
 * Existing subjects that already have seed data in the question bank.
 * Use this to verify which subjects have real data vs. placeholders.
 */
export const EXISTING_SUBJECT_IDS: ReadonlySet<string> = new Set(
  EXISTING_SUBJECTS.map((s) => s.id),
)

/**
 * Check if a subject ID refers to a subject with existing seed data.
 */
export function isExistingSubject(id: string): boolean {
  return EXISTING_SUBJECT_IDS.has(id)
}

/**
 * Get a subject by its ID.
 */
export function getSubjectById(id: string): AcademicSubject | undefined {
  return ALL_SUBJECTS.find((s) => s.id === id)
}

/**
 * Get all subjects for a given year and semester.
 */
export function getSubjectsForSemester(year: number, semester: number): AcademicSubject[] {
  return ALL_SUBJECTS.filter((s) => s.year === year && s.semester === semester)
}

/**
 * Get all semesters for a given year.
 */
export function getSemestersForYear(year: number): number[] {
  return CSE_SCHEME.years
    .find((y) => y.year === year)
    ?.semesters.map((s) => s.semester) ?? []
}

/**
 * All available years.
 */
export const AVAILABLE_YEARS = CSE_SCHEME.years.map((y) => ({
  value: y.year,
  label: y.label,
}))

/**
 * Semester labels for the selector.
 */
export function getSemesterOptions(year: number): { value: number; label: string }[] {
  const yearInfo = CSE_SCHEME.years.find((y) => y.year === year)
  if (!yearInfo) return []
  return yearInfo.semesters.map((s) => ({
    value: s.semester,
    label: s.label,
  }))
}

/**
 * Subject options for a given year/semester, formatted for <Select> components.
 */
export function getSubjectOptions(
  year: number,
  semester: number,
): { value: string; label: string }[] {
  return getSubjectsForSemester(year, semester).map((s) => ({
    value: s.id,
    label: s.name,
  }))
}

/**
 * Category label map.
 */
export const SUBJECT_CATEGORY_LABELS: Record<SubjectCategory, string> = {
  core: "Core",
  "professional-core": "Professional Core",
  "professional-elective": "Professional Elective",
  "open-elective": "Open Elective",
  mathematics: "Mathematics",
  "basic-sciences": "Basic Sciences",
  humanities: "Humanities & Management",
  practical: "Practical / Laboratory",
  project: "Project / Seminar",
}
