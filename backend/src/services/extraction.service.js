import { PDFParse } from "pdf-parse"
import { createWorker } from "tesseract.js"
import mongoose from "mongoose"
import { Question } from "../models/Question.js"

const EXTRACTION_STATUS = "Extracted"
const REVIEW_STATUS = "Pending"
const BLOOM_LEVEL_DEFAULT = "Unclassified"
const COURSE_OUTCOME_DEFAULT = "Unmapped"
const QUESTION_TYPE_DEFAULT = "Short Answer"

async function extractTextFromPdfBuffer(dataBuffer) {
  const parser = new PDFParse({ data: dataBuffer })
  try {
    const result = await parser.getText()
    await parser.destroy()
    return {
      numpages: result.totalPages || 1,
      text: result.text || "",
      parser: parser,
    }
  } catch (error) {
    await parser.destroy()
    throw error
  }
}

async function extractTextViaOcr(dataBuffer) {
  const parser = new PDFParse({ data: dataBuffer })
  try {
    const screenshotResult = await parser.getScreenshot({})
    await parser.destroy()

    if (!screenshotResult.pages || screenshotResult.pages.length === 0) {
      return {
        success: false,
        error: "PDF has no renderable pages.",
        requiresOcr: true,
        pages: 0,
      }
    }

    let worker
    try {
      worker = await createWorker("eng")
    } catch {
      return {
        success: false,
        error: "OCR engine failed to initialize. Tesseract.js worker not available.",
        requiresOcr: true,
        pages: screenshotResult.pages.length,
      }
    }

    const ocrPages = []
    for (const page of screenshotResult.pages) {
      try {
        const result = await worker.recognize(page.data)
        const text = result.data.text || ""
        ocrPages.push({
          pageNumber: page.pageNumber,
          text: text,
          confidence: result.data.confidence,
        })
      } catch (err) {
        ocrPages.push({
          pageNumber: page.pageNumber,
          text: "",
          confidence: 0,
          error: err.message,
        })
      }
    }

    await worker.terminate()

    const fullText = ocrPages.map((p) => p.text).join("\n")
    const hasUsableText = ocrPages.some((p) => p.text && p.text.trim().length > 20)

    return {
      success: hasUsableText,
      numpages: screenshotResult.pages.length,
      text: fullText,
      ocrPages: ocrPages,
      requiresOcr: false,
    }
  } catch (error) {
    await parser.destroy()
    return {
      success: false,
      error: "OCR processing failed: " + error.message,
      requiresOcr: true,
      pages: 0,
    }
  }
}

function cleanText(text) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\t/g, " ")
    .replace(/\u00a0/g, " ")
    .replace(/[ \u00a0]{2,}/g, " ")
    .trim()
}

function splitIntoPages(pdfData) {
  if (pdfData.numpages && pdfData.text) {
    const pages = []
    const textPerPage = pdfData.text.split(/\f/)
    for (let i = 0; i < textPerPage.length; i++) {
      const pageText = cleanText(textPerPage[i] || "")
      if (pageText) {
        pages.push({ pageNumber: i + 1, text: pageText })
      }
    }
    return pages
  }
  return [{ pageNumber: 1, text: cleanText(pdfData.text || "") }]
}

function detectQuestionBoundaries(pages) {
  const questionPatterns = [
    /^Q\s*\.\s*(\d+)[.\s]/gmi,
    /^Q\s*(\d+)[.\s]/gmi,
    /^Question\s+(\d+)[.\s]/gmi,
    /^(\d+)[.\s]/gm,
  ]

  const subQuestionPatterns = [
    /^\(\s*([a-z])\s*\)/gmi,
    /^\(([a-z])\)/gmi,
    /^([a-z])[.\s]/gmi,
  ]

  const allText = pages.map((p) => p.text).join("\n---PAGE_BREAK---\n")
  const lines = allText.split("\n")

  const candidates = []
  let currentQuestion = null
  let currentPage = 1

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (line === "---PAGE_BREAK---") {
      currentPage++
      continue
    }

    let matched = false
    for (const pattern of questionPatterns) {
      pattern.lastIndex = 0
      const match = pattern.exec(line)
      if (match) {
        if (currentQuestion) {
          candidates.push(currentQuestion)
        }
        const questionNum = match[1]
        currentQuestion = {
          questionNumber: questionNum,
          rawText: line,
          startLine: i,
          page: currentPage,
          subQuestions: [],
          fullText: line,
        }
        matched = true
        break
      }
    }

    if (!matched && currentQuestion) {
      let subMatched = false
      for (const pattern of subQuestionPatterns) {
        pattern.lastIndex = 0
        const match = pattern.exec(line)
        if (match) {
          currentQuestion.subQuestions.push({
            label: match[1].toLowerCase(),
            text: line,
            lineIndex: i,
          })
          subMatched = true
          break
        }
      }
      if (!subMatched) {
        currentQuestion.fullText += "\n" + line
        currentQuestion.rawText += "\n" + line
      }
    }
  }

  if (currentQuestion) {
    candidates.push(currentQuestion)
  }

  return candidates
}

function extractMarksFromText(text) {
  const marksPatterns = [
    /\((\d+)\s*marks?\)/gi,
    /\[(\d+)\s*marks?\]/gi,
    /-(\d+)\s*marks?/gi,
    /(\d+)\s*marks?/gi,
  ]

  for (const pattern of marksPatterns) {
    const matches = [...text.matchAll(pattern)]
    if (matches.length > 0) {
      const marks = matches.map((m) => Number(m[1])).filter((m) => m > 0 && m <= 100)
      if (marks.length > 0) {
        return Math.max(...marks)
      }
    }
  }
  return null
}

function parseQuestionsFromCandidates(candidates) {
  const questions = []

  for (const candidate of candidates) {
    const marks = extractMarksFromText(candidate.fullText)
    const questionText = candidate.fullText
      .replace(/\((\d+)\s*marks?\)/gi, "")
      .replace(/\[(\d+)\s*marks?\]/gi, "")
      .replace(/-(\d+)\s*marks?/gi, "")
      .replace(/\s+/g, " ")
      .trim()

    if (!questionText || questionText.length < 10) {
      continue
    }

    const subQuestions = candidate.subQuestions.map((sq) => ({
      label: sq.label,
      text: sq.text
        .replace(/\((\d+)\s*marks?\)/gi, "")
        .replace(/\[(\d+)\s*marks?\]/gi, "")
        .replace(/\s+/g, " ")
        .trim(),
    })).filter((sq) => sq.text.length > 5)

    questions.push({
      questionNumber: candidate.questionNumber,
      questionText,
      marks: marks || 1,
      sourcePage: String(candidate.page),
      subQuestions,
    })
  }

  return questions
}

async function checkDuplicateQuestion(sourcePaperId, questionNumber, userId) {
  const existing = await Question.findOne({
    sourcePaperId: new mongoose.Types.ObjectId(sourcePaperId),
    questionNumber,
    createdBy: userId,
  })
  return !!existing
}

async function saveQuestions(questions, sourceInfo, userId) {
  const created = []
  const skipped = []

  for (const q of questions) {
    const isDuplicate = await checkDuplicateQuestion(sourceInfo.sourcePaperId, q.questionNumber, userId)
    if (isDuplicate) {
      skipped.push({ questionNumber: q.questionNumber, reason: "duplicate" })
      continue
    }

    const questionDoc = await Question.create({
      questionText: q.questionText,
      subjectId: sourceInfo.subjectId,
      sourcePaperId: new mongoose.Types.ObjectId(sourceInfo.sourcePaperId),
      sourceInstitution: sourceInfo.sourceInstitution,
      sourceExamType: sourceInfo.sourceExamType,
      sourceSession: sourceInfo.sourceSession,
      sourceYear: sourceInfo.sourceYear,
      sourcePage: q.sourcePage,
      marks: q.marks,
      unit: "",
      topic: "",
      bloomLevel: BLOOM_LEVEL_DEFAULT,
      courseOutcome: COURSE_OUTCOME_DEFAULT,
      questionType: QUESTION_TYPE_DEFAULT,
      questionNumber: q.questionNumber,
      extractionStatus: EXTRACTION_STATUS,
      reviewStatus: REVIEW_STATUS,
      createdBy: userId,
    })

    created.push(questionDoc)
  }

  return { created, skipped }
}

export async function extractQuestionsFromPdfBuffer(dataBuffer, sourceInfo, userId) {
  let pdfData = await extractTextFromPdfBuffer(dataBuffer)

  let ocrUsed = false

  if (!pdfData.text || pdfData.text.trim().length < 50) {
    const ocrResult = await extractTextViaOcr(dataBuffer)

    if (!ocrResult.success) {
      return {
        success: false,
        error: ocrResult.error || "OCR extraction failed.",
        requiresOcr: ocrResult.requiresOcr || true,
        pages: ocrResult.pages || 1,
        extractedCount: 0,
      }
    }

    pdfData = {
      numpages: ocrResult.numpages,
      text: ocrResult.text,
    }
    ocrUsed = true
  }

  const pages = splitIntoPages(pdfData)
  const candidates = detectQuestionBoundaries(pages)
  const parsedQuestions = parseQuestionsFromCandidates(candidates)
  const { created, skipped } = await saveQuestions(parsedQuestions, sourceInfo, userId)

  return {
    success: true,
    sourcePaperId: sourceInfo.sourcePaperId,
    pages: pdfData.numpages,
    ocrUsed,
    candidateQuestions: candidates.length,
    parsedQuestions: parsedQuestions.length,
    extractedCount: created.length,
    skippedCount: skipped.length,
    skipped,
    requiresReview: true,
    questions: created.map((q) => ({
      id: q._id,
      questionNumber: q.questionNumber,
      marks: q.marks,
      sourcePage: q.sourcePage,
    })),
  }
}

export { EXTRACTION_STATUS, REVIEW_STATUS }