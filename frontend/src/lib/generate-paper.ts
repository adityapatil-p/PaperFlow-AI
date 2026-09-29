import type {
  Blueprint,
} from "@/lib/blueprint"
import { paperToText } from "@/lib/paper-editor"
import { getSubjectById } from "@/lib/academic-subjects"
import type { Question } from "@/lib/question-bank"

export type PaperSet = "A" | "B" | "C"

export interface PaperSubQuestion {
  label: string
  text: string
  marks: number
  bloomLevel?: string
  difficulty?: string
  co?: string
}

export interface PaperQuestion {
  label: string
  marks: number
  subQuestions: PaperSubQuestion[]
}

export interface PaperQuestionGroup {
  number: number
  unit: string
  type: "compulsory" | "choice"
  questions: PaperQuestion[]
  totalMarks: number
}

export interface PaperMetadata {
  logo: string
  college: string
  session: string
  examination: string
  programme: string
  branch: string
  semester: string
  scheme: string
  subject: string
  subjectCode: string
  date: string
  time: string
  maximumMarks: number
  instructions: string[]
  showCourseOutcomes: boolean
  courseOutcomes: string[]
  footerText: string
}

export interface GeneratedPaper {
  set: PaperSet
  metadata: PaperMetadata
  blueprint: Blueprint
  questionGroups: PaperQuestionGroup[]
  generatedAt: string
}

const SET_INDEX: Record<PaperSet, number> = { A: 0, B: 1, C: 2 }

interface McqStem {
  text: string
  options: string[]
}

type Stem = McqStem | string

const MCQ_POOL: McqStem[] = [
  { text: "Which of the following is the time complexity of binary search on a sorted array?", options: ["O(n)", "O(log n)", "O(n log n)", "O(n²)"] },
  { text: "Which data structure operates on a First-In-First-Out basis?", options: ["Stack", "Queue", "Tree", "Heap"] },
  { text: "The average time complexity of quicksort is", options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"] },
  { text: "Which traversal of a binary tree visits the left subtree, then the root, then the right subtree?", options: ["Pre-order", "In-order", "Post-order", "Level-order"] },
  { text: "A hash table uses which technique for direct access?", options: ["Indexing", "Hashing", "Sorting", "Searching"] },
  { text: "The height of a balanced binary search tree with n nodes is", options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"] },
  { text: "Which sorting algorithm has the worst-case time complexity of O(n log n)?", options: ["Bubble sort", "Merge sort", "Selection sort", "Insertion sort"] },
  { text: "A complete binary tree can be efficiently stored in", options: ["Linked list", "Array", "Stack", "Queue"] },
  { text: "Depth-first search on a graph with V vertices and E edges has time complexity", options: ["O(V)", "O(E)", "O(V + E)", "O(V × E)"] },
  { text: "Which data structure is used in the implementation of a priority queue?", options: ["Stack", "Queue", "Heap", "Linked list"] },
  { text: "The space complexity of merge sort is", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"] },
  { text: "Which of the following is NOT a divide-and-conquer algorithm?", options: ["Merge sort", "Quick sort", "Bubble sort", "Binary search"] },
]

const SHORT_POOL: string[] = [
  "Explain the difference between a stack and a queue with suitable examples.",
  "Define Big-O notation and state the time complexity of linear search.",
  "What is a binary search tree? List its properties.",
  "Explain the concept of recursion with a suitable example.",
  "What is hashing? Describe any two hash collision resolution techniques.",
  "Define a graph. Differentiate between directed and undirected graphs.",
  "What is a priority queue? Give its applications.",
  "Explain the working of selection sort with a small example.",
  "What is a complete binary tree? How is it represented in an array?",
  "Define depth-first search and breadth-first search. State one application each.",
  "What is the difference between a linear data structure and a non-linear data structure?",
  "Explain the concept of dynamic programming with an example.",
  "What is a heap? Differentiate between max-heap and min-heap.",
  "Describe the divide and conquer strategy with an example.",
  "What is an adjacency matrix? How does it differ from an adjacency list?",
  "Explain the working of insertion sort. What is its best-case time complexity?",
  "Define a spanning tree. How does a minimum spanning tree differ?",
  "What is a circular queue? Explain its advantage over a linear queue.",
  "Explain the concept of tail recursion with an example.",
  "What is a trie? Describe its applications in string searching.",
]

const LONG_POOL: string[] = [
  "Write an algorithm to reverse a singly linked list and analyse its time and space complexity.",
  "Explain the different types of binary tree traversals (in-order, pre-order, post-order) with examples.",
  "Compare and contrast adjacency matrix and adjacency list representations of a graph.",
  "Explain Dijkstra's shortest path algorithm with a worked example on a weighted graph.",
  "Discuss the working of quicksort algorithm. Analyse its best, average and worst case time complexity.",
  "Explain the concept of dynamic programming using the Fibonacci series. Compare it with memoization.",
  "Design a hash table for a student database. Discuss collision resolution using chaining and open addressing.",
  "Explain the working of Kruskal's and Prim's algorithms for minimum spanning tree. Compare their complexities.",
  "What is a B-tree? Explain the operations of insertion and deletion in a B-tree of order m.",
  "Discuss the divide and conquer paradigm. Apply it to solve the closest pair of points problem.",
  "Explain the Knuth-Morris-Pratt (KMP) pattern matching algorithm with an example and analyse its complexity.",
  "What is a red-black tree? Explain its properties and the advantages of using it over a regular BST.",
  "Discuss the concept of graph colouring. Explain its application in job scheduling.",
  "Explain the working of the travelling salesman problem using dynamic programming. Analyse its time complexity.",
  "Explain the A* search algorithm. How does it improve upon Dijkstra's algorithm?",
  "Discuss the implementation of a skip list. Compare its performance with balanced BSTs.",
  "What is a bloom filter? Explain its working, false positive rate, and applications.",
  "Explain the Bellman-Ford algorithm for shortest paths. How does it handle negative weight edges?",
  "Discuss the Ford-Fulkerson method for maximum flow in a network. Explain with an example.",
  "Explain the concept of amortized analysis. Apply it to justify the complexity of dynamic array resizing.",
]

const CASE_POOL: string[] = [
  "A social network stores user connections as a graph. Design an efficient data structure to find mutual friends between two users. Analyse time and space complexity.",
  "A library system needs to search books by ISBN. Compare and justify using a hash table vs. a balanced BST. Implement the chosen structure with insertion and search operations.",
  "A routing system must find the shortest path between any two cities. Design a solution using Dijkstra's algorithm. Discuss the choice of data structures and overall complexity.",
  "A compiler uses a symbol table for variable lookup. Design a symbol table using a hash table with chaining. Analyse the average and worst case lookup time.",
  "An e-commerce platform needs to display top-10 trending products. Design a data structure that supports efficient insertion, deletion, and finding the k-th largest element.",
  "A file system organises files in a hierarchical tree structure. Design the data structure to support listing all files in a directory and searching for a file by name.",
]

const POOLS: Record<string, Stem[]> = {
  mcq: MCQ_POOL,
  short: SHORT_POOL,
  long: LONG_POOL,
  case: CASE_POOL,
}

function pick<T>(
  pool: T[],
  count: number,
  set: PaperSet,
  offset: number,
  usedIndices: Set<number>,
): T[] {
  const start = (SET_INDEX[set] * 4 + offset) % pool.length
  const result: T[] = []
  let idx = start
  for (let index = 0; index < count; index++) {
    while (usedIndices.has(idx % pool.length)) {
      idx++
    }
    usedIndices.add(idx % pool.length)
    result.push(pool[idx % pool.length]!)
    idx++
  }
  return result
}

function resolvePoolKey(marks: number, groupIndex: number): string {
  if (marks <= 1) return "mcq"
  if (marks <= 4) return "short"
  if (marks >= 8) return "long"
  return groupIndex % 2 === 0 ? "short" : "long"
}

function stemText(stem: Stem): string {
  return typeof stem === "string" ? stem : stem.text
}

export function normalizeQuestionNumbers(groups: PaperQuestionGroup[]): PaperQuestionGroup[] {
  let nextNumber = 1
  return groups.map((group) => {
    const questions = group.questions.map((q) => {
      const number = nextNumber++
      const subQuestions = q.subQuestions.map((sq, si) => ({
        ...sq,
        label: String.fromCharCode(97 + si),
      }))
      return { ...q, label: `Q.${number}`, subQuestions }
    })
    return { ...group, questions }
  })
}

export function generatePaper(blueprint: Blueprint, set: PaperSet, subjectId?: string, questions: Question[] = []): GeneratedPaper {
  // Filter questions for the selected subject
  const subjectQuestions = questions.filter(q => q.subject === subjectId || q.subjectId === subjectId)
  
  if (subjectQuestions.length === 0) {
    throw new Error(`No questions available for subject ${subjectId}`)
  }

  // For now, we do not implement full blueprint-driven selection.
  // Generation is blocked until real question-bank integration.
  throw new Error('Question-bank driven generation not yet implemented. Please add questions to the Question Bank.')

  // The following code is kept for future implementation but unreachable.
  let poolOffset = SET_INDEX[set] * 7
  const usedIndicesPerPool: Record<string, Set<number>> = {
    mcq: new Set(),
    short: new Set(),
    long: new Set(),
    case: new Set(),
  }

  const rawGroups = blueprint.questionGroups.map((group, gi) => {
    const questions = group.questions.map((blueprintQuestion) => {
      const subQuestions = blueprintQuestion.subQuestions.map((blueprintSubQ, si) => {
        const poolKey = resolvePoolKey(blueprintSubQ.marks, gi)
        const pool = POOLS[poolKey] ?? LONG_POOL
        const usedIndices = usedIndicesPerPool[poolKey]!
        const stems = pick(pool, 1, set, poolOffset + si, usedIndices)
        poolOffset += 1
        const stem = stems[0]!
        return {
          label: blueprintSubQ.label,
          text: stemText(stem),
          marks: blueprintSubQ.marks,
          bloomLevel: blueprintSubQ.bloomLevel,
          difficulty: blueprintSubQ.difficulty,
        }
      })
      return {
        label: blueprintQuestion.label,
        marks: blueprintQuestion.marks,
        subQuestions,
      }
    })
    return {
      number: group.number,
      unit: group.unit,
      type: group.type,
      questions,
      totalMarks: group.totalMarks,
    }
  })

  const questionGroups = normalizeQuestionNumbers(rawGroups)

  return {
    set,
    metadata: buildMetadata(blueprint, questionGroups, subjectId),
    blueprint,
    questionGroups,
    generatedAt: new Date().toLocaleString(),
  }
}

export function buildMetadata(blueprint: Blueprint, questionGroups?: PaperQuestionGroup[], subjectId?: string): PaperMetadata {
  let instructionText = "Solve as per instructions."
  if (questionGroups) {
    const orPairs: string[] = []
    let qIdx = 0
    for (const group of questionGroups) {
      if (group.type === "choice" && group.questions.length >= 2) {
        const labels = group.questions.map((q) => q.label)
        orPairs.push(`${labels[0]} or ${labels[1]}`)
      }
      qIdx++
    }
    if (orPairs.length > 0) {
      instructionText = `Solve ${orPairs.map((p) => `(${p})`).join(", ")}. Each pair is an OR choice.`
    }
  }

  const subject = subjectId ? getSubjectById(subjectId) : null

  return {
    logo: "",
    college: "Nagpur Institute of Technology",
    session: "2026-27",
    examination: "Mid Semester Test - 1",
    programme: "B.Tech",
    branch: "Computer Sci. & Engineering",
    semester: subject ? `Semester - ${subject.semester}` : "Semester - VII",
    scheme: "CBCS",
    subject: subject?.name ?? "Subject",
    subjectCode: subject?.code ?? "CODE",
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }),
    time: "10 AM to 11:30 AM",
    maximumMarks: blueprint.maximumMarks,
    instructions: [
      instructionText,
      "Assume suitable data wherever necessary.",
      "All questions carry marks as indicated.",
      "Draw neat and labelled diagrams wherever necessary.",
    ],
    showCourseOutcomes: false,
    courseOutcomes: subject?.courseOutcomes?.map((co) => `${co.code}: ${co.description}`) ?? [],
    footerText: "**** Best Luck ****",
  }
}

export function downloadPaper(paper: GeneratedPaper, _format: "pdf" | "docx"): void {
  const blob = new Blob([paperToText(paper)], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = `set-${paper.set.toLowerCase()}-paper.txt`
  anchor.click()
  URL.revokeObjectURL(url)
}
