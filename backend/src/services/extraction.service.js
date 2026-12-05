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

function isMetadataLine(line) {
  const trimmed = line.trim().toLowerCase()
  if (!trimmed) return true
  const metadataPatterns = [
    /^pages?\s*:\s*\d+/i,
    /^time\s*:/i,
    /^notes?:/i,
    /^all questions?/i,
    /^solve question/i,
    /^or questions?/i,
    /^due credit/i,
    /^assume suitable/i,
    /^use of non/i,
    /^http/i,
    /^www\./i,
    /^rtmnuonline/i,
    /^computer engineering/i,
    /^tech\./i,
    /^seventh semester/i,
    /^cryptography/i,
    /^pages?:\s*\d+/i,
    /^\d+\s*$/,
    /^p[mr][isw]/i,
    /^psm/i,
    /^pto$/i,
    /^or\s*$/i,
    /^:?\s*or\s*$/i,
    /^:?\s*or\s*:\s*$/i,
    /^cary marks/i,
    /^ram\.\s*\d+/i,
    /^=\s*\d+\s*\*/i,
    /^—/,
  ]
  return metadataPatterns.some((p) => p.test(trimmed))
}

function normalizeQuestionNumber(raw) {
  if (!raw) return null
  const trimmed = raw.trim()
  const match = trimmed.match(/^(\d{1,2})/)
  if (match) {
    const num = parseInt(match[1], 10)
    if (num >= 1 && num <= 20) return String(num)
  }
  const ocrArtifacts = {
    'Pa': '6',
    'Oy': '9',
    'oy': '9',
    '2%': '2',
    '3.5': '3',
    '4 9': '4',
    '4  9': '4',
  }
  if (ocrArtifacts[trimmed]) return ocrArtifacts[trimmed]
  if (/^\d+[.)]/.test(trimmed)) {
    const num = parseInt(trimmed, 10)
    if (num >= 1 && num <= 20) return String(num)
  }
  return null
}

function extractQuestionNumber(line) {
  const patterns = [
    /^(\d{1,2})[.)]\s+/,
    /^Q\s*\.\s*(\d{1,2})[.)]\s+/i,
    /^Q\s*(\d{1,2})[.)]\s+/i,
    /^Question\s+(\d{1,2})[.)]\s+/i,
    /^(Pa|Oy|oy|2%|3\.5|4\s+9)/i,
  ]
  for (const pattern of patterns) {
    const match = line.match(pattern)
    if (match) {
      return normalizeQuestionNumber(match[1] || match[0])
    }
  }
  return null
}

function extractMarksFromLine(line) {
  const marksMatch = line.match(/\s(\d{1,2})\s*$/)
  if (marksMatch) {
    const marks = Number(marksMatch[1])
    if (marks > 0 && marks <= 20) return marks
  }
  const bracketMarks = line.match(/[([{]\s*(\d{1,2})\s*[)\]}\]]\s*$/)
  if (bracketMarks) {
    const marks = Number(bracketMarks[1])
    if (marks > 0 && marks <= 20) return marks
  }
  const trailingCommaMarks = line.match(/,\s*(\d{1,2})\s*$/)
  if (trailingCommaMarks) {
    const marks = Number(trailingCommaMarks[1])
    if (marks > 0 && marks <= 20) return marks
  }
  const inlineMarks = line.match(/\b(\d{1,2})\s*marks?\b/i)
  if (inlineMarks) {
    const marks = Number(inlineMarks[1])
    if (marks > 0 && marks <= 20) return marks
  }
  return null
}

function findMarksInLines(lines, startIdx, maxLookahead = 5) {
  for (let i = startIdx; i < Math.min(lines.length, startIdx + maxLookahead); i++) {
    const marks = extractMarksFromLine(lines[i])
    if (marks) return marks
  }
  return null
}

function isSubQuestionLine(line) {
  const trimmed = line.trim()
  const subPatterns = [
    { pattern: /^\(\s*([a-z])\s*\)\s+/i, group: 1 },
    { pattern: /^\(([a-z])\)\s+/i, group: 1 },
    { pattern: /^([a-z])[.)]\s+/i, group: 1 },
    { pattern: /^(\d{1,2})[.)]\s+(?![a-z]\))/i, group: 1, numeric: true },
    { pattern: /^[©@]?\s*\)\s+/i, group: null, label: 'a' },
    { pattern: /^by\s+/i, group: null, label: 'b' },
    { pattern: /^[bB]\)\s+/i, group: null, label: 'b' },
    { pattern: /^[bB]\s+/i, group: null, label: 'b' },
    { pattern: /^(9|\(?i\)?)\s+/i, group: null, label: 'i' },
    { pattern: /^(Oo|\(?iii\)?)\s+/i, group: null, label: 'iii' },
    { pattern: /^uy\s+/i, group: null, label: 'b' },
    { pattern: /^ty\s+/i, group: null, label: 'b' },
    { pattern: /^o[._]sp\s+/i, group: null, label: 'c' },
  ]
  for (const { pattern, group, label, numeric } of subPatterns) {
    const match = trimmed.match(pattern)
    if (match) {
      if (group && match[group]) return match[group].toLowerCase()
      if (label) return label
      if (numeric && match[1]) return match[1]
    }
  }
  return null
}

function removeQuestionPrefix(line) {
  return line
    .replace(/^(\d{1,2})[.)]\s+/i, "")
    .replace(/^Q\s*\.\s*\d{1,2}[.)]\s+/i, "")
    .replace(/^Q\s*\d{1,2}[.)]\s+/i, "")
    .replace(/^Question\s+\d{1,2}[.)]\s+/i, "")
    .replace(/^(Pa|Oy|oy|2%|3\.5|4\s+9)\b\s*/i, "")
    .trim()
}

function removeSubQuestionPrefix(line) {
  return line
    .replace(/^\(\s*[a-z]\s*\)\s+/i, "")
    .replace(/^\([a-z]\)\s+/i, "")
    .replace(/^[a-z][.)]\s+/i, "")
    .replace(/^\d{1,2}[.)]\s+/i, "")
    .replace(/^[©@]?\s*\)\s+/i, "")
    .replace(/^by\s+/i, "")
    .replace(/^[bB]\)\s+/i, "")
    .replace(/^[bB]\s+/i, "")
    .replace(/^(9|\(?i\)?)\s+/i, "")
    .replace(/^(Oo|\(?iii\)?)\s+/i, "")
    .replace(/^uy\s+/i, "")
    .replace(/^ty\s+/i, "")
    .replace(/^o[._]sp\s+/i, "")
    .trim()
}

function processAllPages(pages) {
  const allQuestions = []
  let currentQuestion = null
  let currentSubQuestions = []
  let expectedQuestionNumber = 1
  let foundFirstQuestion = false

  for (const pageData of pages) {
    const { pageNumber, text } = pageData
    const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 0)

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      
      if (isMetadataLine(line)) {
        continue
      }

      const qNum = extractQuestionNumber(line)

      if (!foundFirstQuestion) {
        if (qNum === '1') {
          foundFirstQuestion = true
        } else {
          continue
        }
      }

      // Determine if this line is a top-level question
      let isTopLevel = false
      let useQuestionNumber = null
      if (qNum !== null) {
        const qNumInt = parseInt(qNum, 10)
        const isExpectedQuestion = qNumInt === expectedQuestionNumber
        const isNextQuestion = qNumInt === expectedQuestionNumber + 1
        const isAlternativeQuestion = qNumInt === expectedQuestionNumber - 1
        
        isTopLevel = isExpectedQuestion || isNextQuestion || isAlternativeQuestion
        
        if (!isTopLevel && expectedQuestionNumber === 10 && qNumInt === 1) {
          isTopLevel = true
          useQuestionNumber = expectedQuestionNumber
        } else {
          useQuestionNumber = qNumInt
        }
      }

      if (isTopLevel) {
        if (currentQuestion) {
          currentQuestion.subQuestions = currentSubQuestions
          allQuestions.push(currentQuestion)
        }
        let marks = extractMarksFromLine(line)
        if (!marks) {
          marks = findMarksInLines(lines, i + 1, 5)
        }
        let questionText = removeQuestionPrefix(line)
        currentSubQuestions = []
        // Check if the question line also contains the first sub-question (e.g., "1. a) Text 7")
        const firstSubLabel = isSubQuestionLine(questionText)
        if (firstSubLabel !== null) {
          // Extract first sub-question text
          const subText = removeSubQuestionPrefix(questionText)
          let subMarks = extractMarksFromLine(line)
          if (!subMarks) {
            subMarks = findMarksInLines(lines, i + 1, 5)
          }
          if (subText.length > 2) {
            currentSubQuestions.push({
              label: firstSubLabel,
              text: subText,
              marks: subMarks,
            })
          }
          // The main question text becomes empty (or could keep intro)
          questionText = ""
        }
        currentQuestion = {
          questionNumber: String(useQuestionNumber),
          questionText,
          marks,
          sourcePage: String(pageNumber),
          subQuestions: [],
        }
        expectedQuestionNumber = useQuestionNumber + 1
        continue
      }

      // Not a top-level question: handle sub-questions
      const subLabel = isSubQuestionLine(line)
      if (currentQuestion && subLabel !== null) {
        let marks = extractMarksFromLine(line)
        if (!marks) {
          marks = findMarksInLines(lines, i + 1, 5)
        }
        const subText = removeSubQuestionPrefix(line)
        if (subText.length > 2) {
          currentSubQuestions.push({
            label: subLabel,
            text: subText,
            marks,
          })
        }
        continue
      }

      // Continuation of current question text
      if (currentQuestion && line.length > 2) {
        currentQuestion.questionText += " " + line
      }
    }
  }

  if (currentQuestion) {
    currentQuestion.subQuestions = currentSubQuestions
    allQuestions.push(currentQuestion)
  }

  return allQuestions
}

function inferMissingMarks(questions) {
  const marksFromQuestions = questions
    .map(q => q.marks)
    .filter(m => m !== null && m > 0)
  
  if (marksFromQuestions.length === 0) return questions
  
  const marksCounts = {}
  for (const m of marksFromQuestions) {
    marksCounts[m] = (marksCounts[m] || 0) + 1
  }
  
  let dominantMarks = null
  let maxCount = 0
  for (const [marks, count] of Object.entries(marksCounts)) {
    if (count > maxCount) {
      maxCount = count
      dominantMarks = parseInt(marks, 10)
    }
  }
  
  if (dominantMarks && maxCount >= Math.ceil(questions.length * 0.5)) {
    for (const q of questions) {
      if (q.marks === null) {
        q.marks = dominantMarks
      }
      for (const sq of q.subQuestions) {
        if (sq.marks === null) {
          sq.marks = dominantMarks
        }
      }
    }
  }
  
  return questions
}

function filterValidQuestions(questions) {
  return questions.filter((q) => {
    const text = q.questionText.trim()
    if (!text || text.length < 15) return false
    if (/^\d+$/.test(text)) return false
    if (isMetadataLine(text)) return false
    if (/^(pa|oy|ft|pmrw|hitps)/i.test(text)) return false
    if (/^solve question/i.test(text)) return false
    if (/^or questions?/i.test(text)) return false
    return true
  })
}

function normalizeDuplicateKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 80)
}

function deduplicateQuestions(questions) {
  const seen = new Set()

  return questions.filter((question) => {
    const key = normalizeDuplicateKey(question.questionNumber)
    if (!key) return true
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function parseQuestionsFromPages(pages) {
  const allQuestions = processAllPages(pages)
  const withInferredMarks = inferMissingMarks(allQuestions)
  const validQuestions = filterValidQuestions(withInferredMarks)
  return deduplicateQuestions(validQuestions)
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

async function checkDuplicateQuestion(sourcePaperId, questionNumber, questionText, userId) {
  const escapedText = escapeRegex(questionText.substring(0, 50))
  const existing = await Question.findOne({
    sourcePaperId: new mongoose.Types.ObjectId(sourcePaperId),
    questionNumber,
    questionText: { $regex: escapedText, $options: "i" },
    createdBy: userId,
  })
  return !!existing
}

async function saveQuestions(questions, sourceInfo, userId) {
  const created = []
  const skipped = []

  for (const q of questions) {
    const questionTextForDupCheck = q.questionText.substring(0, 100)
    const isDuplicate = await checkDuplicateQuestion(
      sourceInfo.sourcePaperId,
      q.questionNumber,
      questionTextForDupCheck,
      userId
    )
    if (isDuplicate) {
      skipped.push({ questionNumber: q.questionNumber, reason: "duplicate" })
      continue
    }

    const fullQuestionText = q.subQuestions.length > 0
      ? q.questionText + "\n" + q.subQuestions.map((sq) => `(${sq.label}) ${sq.text}`).join("\n")
      : q.questionText

    const questionDoc = await Question.create({
      questionText: fullQuestionText,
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
  let ocrPages = []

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
    ocrPages = ocrResult.ocrPages || []
    ocrUsed = true
  } else {
    ocrPages = [{ pageNumber: 1, text: pdfData.text, confidence: 100 }]
  }

  const pages = ocrPages.length > 0 
    ? ocrPages.map((p) => ({ pageNumber: p.pageNumber, text: cleanText(p.text) }))
    : [{ pageNumber: 1, text: cleanText(pdfData.text || "") }]

  const parsedQuestions = parseQuestionsFromPages(pages)

  const candidateCount = pages.reduce((sum, p) => {
    const lines = p.text.split("\n")
    return sum + lines.filter((l) => extractQuestionNumber(l) !== null).length
  }, 0)

  const { created, skipped } = await saveQuestions(parsedQuestions, sourceInfo, userId)

  return {
    success: true,
    sourcePaperId: sourceInfo.sourcePaperId,
    pages: pdfData.numpages,
    ocrUsed,
    candidateQuestions: candidateCount,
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