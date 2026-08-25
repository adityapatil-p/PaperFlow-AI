import type { GeneratedPaper, PaperMetadata, PaperQuestion, PaperQuestionGroup, PaperSet, PaperSubQuestion } from "@/lib/generate-paper"
import { normalizeQuestionNumbers } from "@/lib/generate-paper"

export type { PaperMetadata, PaperQuestion, PaperQuestionGroup, PaperSubQuestion, PaperSet }

export interface EditablePaperState {
  original: GeneratedPaper
  current: GeneratedPaper
  isDirty: boolean
  matchesBlueprint: boolean
}

export function createEditableState(paper: GeneratedPaper): EditablePaperState {
  return {
    original: paper,
    current: structuredClone(paper),
    isDirty: false,
    matchesBlueprint: true,
  }
}

export function clonePaper(paper: GeneratedPaper): GeneratedPaper {
  return structuredClone(paper)
}

function computeTotalMarks(groups: PaperQuestionGroup[]): number {
  let total = 0
  for (const group of groups) {
    if (group.type === "choice") {
      total += group.questions[0]?.marks ?? 0
    } else {
      for (const q of group.questions) {
        total += q.marks
      }
    }
  }
  return total
}

function recomputeGroupMarks(group: PaperQuestionGroup): PaperQuestionGroup {
  const updated = { ...group }
  updated.questions = updated.questions.map((q) => {
    const marks = q.subQuestions.reduce((s, sq) => s + sq.marks, 0)
    return { ...q, marks }
  })
  if (updated.type === "choice") {
    updated.totalMarks = updated.questions[0]?.marks ?? 0
  } else {
    updated.totalMarks = updated.questions.reduce((s, q) => s + q.marks, 0)
  }
  return updated
}

export function recomputeAllMarks(paper: GeneratedPaper): GeneratedPaper {
  const numbered = normalizeQuestionNumbers(paper.questionGroups)
  const questionGroups = numbered.map(recomputeGroupMarks)
  const maximumMarks = computeTotalMarks(questionGroups)
  return {
    ...paper,
    questionGroups,
    metadata: { ...paper.metadata, maximumMarks },
  }
}

export function getPaperTotalMarks(paper: GeneratedPaper): number {
  return computeTotalMarks(paper.questionGroups)
}

export function getTargetMarks(paper: GeneratedPaper): number {
  return paper.blueprint.maximumMarks
}

export function marksMatchBlueprint(paper: GeneratedPaper): boolean {
  return getPaperTotalMarks(paper) === getTargetMarks(paper)
}

export function countTotalSubQuestions(paper: GeneratedPaper): number {
  let count = 0
  for (const group of paper.questionGroups) {
    for (const q of group.questions) {
      count += q.subQuestions.length
    }
  }
  return count
}

export function paperToText(paper: GeneratedPaper): string {
  const { metadata } = paper
  const lines: string[] = []
  const showCO = metadata.showCourseOutcomes

  if (metadata.college) lines.push(metadata.college.toUpperCase())
  if (metadata.session) lines.push(`SESSION: ${metadata.session}`)
  lines.push("")
  if (metadata.examination) lines.push(metadata.examination)
  lines.push("")
  if (metadata.programme || metadata.branch || metadata.semester) {
    lines.push(`${metadata.programme} in ${metadata.branch},`)
    lines.push(`${metadata.semester}${metadata.scheme ? ` (${metadata.scheme})` : ""}`)
  }
  lines.push("")
  lines.push(`Subject Name: ${metadata.subject}`)
  lines.push(`Subject Code: ${metadata.subjectCode}`)
  lines.push("")
  if (metadata.date) lines.push(`Date: ${metadata.date}`)
  lines.push(`Time: ${metadata.time}`)
  lines.push(`Max Marks: ${metadata.maximumMarks}`)
  lines.push("")
  lines.push("INSTRUCTIONS TO THE CANDIDATE")
  lines.push("")
  metadata.instructions.forEach((instruction, i) => {
    lines.push(`(${i + 1}) ${instruction}`)
  })
  lines.push("")

  if (metadata.showCourseOutcomes && metadata.courseOutcomes.length > 0) {
    lines.push("COURSE OUTCOMES")
    metadata.courseOutcomes.forEach((co, i) => {
      lines.push(`  CO${i + 1}: ${co}`)
    })
    lines.push("")
  }

  for (const group of paper.questionGroups) {
    if (group.type === "choice") {
      for (let qi = 0; qi < group.questions.length; qi++) {
        const question = group.questions[qi]!
        if (qi > 0) {
          lines.push("")
          lines.push("        OR")
          lines.push("")
        }
        for (const sq of question.subQuestions) {
          const coPart = showCO && sq.co ? `  ${sq.co}` : ""
          lines.push(
            `  ${question.label}  |  ${sq.label.toUpperCase()}  |  ${sq.text}  |  ${sq.marks}  |${coPart}`,
          )
        }
      }
    } else {
      const question = group.questions[0]!
      for (const sq of question.subQuestions) {
        const coPart = showCO && sq.co ? `  ${sq.co}` : ""
        lines.push(
          `  ${question.label}  |  ${sq.label.toUpperCase()}  |  ${sq.text}  |  ${sq.marks}  |${coPart}`,
        )
      }
    }
    lines.push("")
  }

  if (metadata.footerText) {
    lines.push("")
    lines.push(metadata.footerText)
  }

  return lines.join("\n")
}
