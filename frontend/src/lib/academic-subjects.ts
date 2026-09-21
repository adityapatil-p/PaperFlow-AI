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
  /** Academic scheme metadata */
  university?: string
  branch?: string
  scheme?: string
  credits?: number
  marks?: {
    total: number
    internal: number
    university: number
  }
  /** Course Outcomes extracted from syllabus */
  courseOutcomes?: Array<{ code: string; description: string }>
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "Acquire knowledge about security goals, background of cryptographic mathematics and identification of its application." },
      { code: "CO2", description: "Understand, analyze and implement the symmetric key algorithm." },
      { code: "CO3", description: "Acquire knowledge about the background of mathematics of asymmetric key cryptography and understand and analyze asymmetric key encryption algorithms, digital signatures." },
      { code: "CO4", description: "Analyze the concept of message integrity and the algorithms for checking the integrity of data." },
      { code: "CO5", description: "Understand and analyze the existing cryptosystem used in networking." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 1,
    marks: { total: 50, internal: 25, university: 25 },
    courseOutcomes: [
      { code: "CO1", description: "Acquire knowledge about security goals, background of cryptographic mathematics and identification of its application." },
      { code: "CO2", description: "Understand, analyze and implement the symmetric key algorithm." },
      { code: "CO3", description: "Acquire knowledge about the background of mathematics of asymmetric key cryptography and understand and analyze asymmetric key encryption algorithms, digital signatures." },
      { code: "CO4", description: "Analyze the concept of message integrity and the algorithms for checking the integrity of data." },
      { code: "CO5", description: "Understand and analyze the existing cryptosystem used in networking." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "Understand basic of deep learning algorithms." },
      { code: "CO2", description: "Represent feedforward Neural Network." },
      { code: "CO3", description: "Evaluate the performance of different deep learning models with respect to the bias variance trade-off, overfitting and underfitting." },
      { code: "CO4", description: "Apply the convolution networks in context with real world problem solving." },
      { code: "CO5", description: "Apply recurrent neural networks in context with real world problem solving." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "Explain the theoretical workings of the graphical, simplex and analytical methods for making effective decision on variables so as to optimize the objective function." },
      { code: "CO2", description: "Identify appropriate optimization method to solve complex problems involved in various industries." },
      { code: "CO3", description: "Demonstrate the optimized material distribution schedule using transportation model to minimize total distribution cost." },
      { code: "CO4", description: "Identify appropriate equipment replacement technique to be adopted to minimize maintenance cost by eliminating equipment break-down." },
      { code: "CO5", description: "Apply the knowledge of game theory concepts to articulate real-world competitive situations to identify strategic decisions to counter the consequences." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "Discuss the concepts of Game design and development." },
      { code: "CO2", description: "Design the processes, and use mechanics for game development." },
      { code: "CO3", description: "Explain the Core architectures of Game Programming." },
      { code: "CO4", description: "Use Game programming platforms, frameworks and engines." },
      { code: "CO5", description: "Create Interactive Games." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "Develop skills in configuring and managing Salesforce orgs." },
      { code: "CO2", description: "Understanding Salesforce Data Management." },
      { code: "CO3", description: "Implementing automation, security and debugging data." },
      { code: "CO4", description: "Acquire programming skills in Apex, Salesforce's programming language." },
      { code: "CO5", description: "Enable to extend and customize Salesforce to meet specific business requirements." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "Understand the basic concepts and applications of Natural Language Processing (NLP)." },
      { code: "CO2", description: "Identify the challenges in NLP and evaluate the solutions to these challenges." },
      { code: "CO3", description: "Analyze and preprocess text data for NLP tasks." },
      { code: "CO4", description: "Apply different NLP techniques and algorithms such as text classification, information retrieval and extraction, syntactic and semantic analysis, and deep learning models." },
      { code: "CO5", description: "Evaluate and compare different NLP techniques and algorithms using appropriate metrics." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "Understand Concept, characteristics, types of big data." },
      { code: "CO2", description: "Build and maintain reliable, scalable, distributed systems with Apache Hadoop." },
      { code: "CO3", description: "Apply Hadoop ecosystem components to solve real world problems." },
      { code: "CO4", description: "Apply machine learning algorithm for big data analysis." },
      { code: "CO5", description: "Implement Big Data Activities using Hive." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "To Understand the basic concepts of Wireless Communication with Cellular system." },
      { code: "CO2", description: "To learn about GSM System with Cell layout, Radio, Network Switching and Operation subsystem, HLR & VLR." },
      { code: "CO3", description: "To learn Wireless LAN with its Architecture and MAC Layer." },
      { code: "CO4", description: "To learn Mobile IP, Dynamic Host Configuration Protocol, Mobile Ad hoc Networks." },
      { code: "CO5", description: "To learn about TCP over Wireless Networks with Wireless Application protocol." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "Develop programming skills in Python programming language." },
      { code: "CO2", description: "Implement object-oriented programming concepts using Python." },
      { code: "CO3", description: "Utilize Python libraries for data analysis and visualization." },
      { code: "CO4", description: "Develop web applications using Flask framework." },
      { code: "CO5", description: "Apply machine learning concepts using Scikit-Learn." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "Understand the fundamentals of Java programming language and its application in software development." },
      { code: "CO2", description: "Implement Java programming constructs such as variables, operators, control statements, loops, and arrays." },
      { code: "CO3", description: "Design and implement object-oriented programs using inheritance, polymorphism, encapsulation, and abstraction concepts in Java." },
      { code: "CO4", description: "Create and use classes, objects, and methods in Java programs." },
      { code: "CO5", description: "Handle exceptions and use input/output techniques in Java programs." },
    ],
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
    university: "RTMNU",
    branch: "Computer Science and Engineering",
    scheme: "CBCS",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    courseOutcomes: [
      { code: "CO1", description: "Understand the fundamental concepts of database management systems." },
      { code: "CO2", description: "Design and implement efficient file organizations and indexing strategies." },
      { code: "CO3", description: "Apply normalization techniques to design efficient relational databases." },
      { code: "CO4", description: "Manage database transactions and ensure data integrity." },
      { code: "CO5", description: "Write SQL queries for data manipulation and retrieval." },
    ],
  },

  // ── Year 4, Semester 8 ──
  {
    id: "deep-learning-advanced",
    name: "Deep Learning (Advanced)",
    code: "CS801",
    category: "professional-elective",
    year: 4,
    semester: 8,
    units: ["Neural Network Architectures", "CNN", "RNN", "Generative Models"],
  },
  {
    id: "natural-language-processing-advanced",
    name: "Natural Language Processing (Advanced)",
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

/**
 * Get course outcomes for a subject.
 */
export function getCourseOutcomes(subjectId: string): Array<{ code: string; description: string }> {
  const subject = getSubjectById(subjectId)
  return subject?.courseOutcomes ?? subject?.syllabus?.courseOutcomes ?? []
}

/**
 * Get credits for a subject.
 */
export function getCredits(subjectId: string): number | undefined {
  const subject = getSubjectById(subjectId)
  return subject?.credits ?? subject?.syllabus?.credits
}

/**
 * Get marks for a subject.
 */
export function getMarks(subjectId: string): { total: number; internal: number; university: number } | undefined {
  const subject = getSubjectById(subjectId)
  return subject?.marks ?? subject?.syllabus?.marks
}

/**
 * Get syllabus units with topics for a subject.
 */
export function getSyllabusUnits(subjectId: string): Array<{ number: number; title: string; hours: number; topics: string[] }> {
  const subject = getSubjectById(subjectId)
  return subject?.syllabus?.units ?? []
}

/**
 * Get textbooks for a subject.
 */
export function getTextbooks(subjectId: string): Array<{ author: string; title: string; edition?: string; publisher?: string; year?: number }> {
  const subject = getSubjectById(subjectId)
  return subject?.syllabus?.textbooks ?? []
}

/**
 * Get references for a subject.
 */
export function getReferences(subjectId: string): Array<{ author: string; title: string; edition?: string; publisher?: string; year?: number }> {
  const subject = getSubjectById(subjectId)
  return subject?.syllabus?.references ?? []
}

/**
 * Get aims for a subject.
 */
export function getAims(subjectId: string): string[] {
  const subject = getSubjectById(subjectId)
  return subject?.syllabus?.aims ?? []
}

/**
 * Get objectives for a subject.
 */
export function getObjectives(subjectId: string): string[] {
  const subject = getSubjectById(subjectId)
  return subject?.syllabus?.objectives ?? []
}

/**
 * Get prerequisites for a subject.
 */
export function getPrerequisites(subjectId: string): string {
  const subject = getSubjectById(subjectId)
  return subject?.syllabus?.prerequisites ?? ""
}
