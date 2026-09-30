import { PDFParse } from "pdf-parse"
import { createWorker } from "tesseract.js"
import { readFileSync } from "node:fs"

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
  const bracketMarks = line.match(/[\[\(]\s*(\d{1,2})\s*[\]\)]\s*$/)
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
  for (const { pattern, group, label } of subPatterns) {
    const match = trimmed.match(pattern)
    if (match) {
      if (group && match[group]) return match[group].toLowerCase()
      if (label) return label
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
      const subLabel = isSubQuestionLine(line)

      if (!foundFirstQuestion) {
        if (qNum === '1') {
          foundFirstQuestion = true
        } else {
          continue
        }
      }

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
        console.log(`  [SUB-${subLabel} p${pageNumber}] ${line.substring(0,60)}... marks=${marks}`)
        continue
      }

      if (qNum !== null) {
        const qNumInt = parseInt(qNum, 10)
        
        const isExpectedQuestion = qNumInt === expectedQuestionNumber
        const isNextQuestion = qNumInt === expectedQuestionNumber + 1
        const isAlternativeQuestion = qNumInt === expectedQuestionNumber - 1
        
        if (isExpectedQuestion || isNextQuestion || isAlternativeQuestion) {
          if (currentQuestion) {
            currentQuestion.subQuestions = currentSubQuestions
            allQuestions.push(currentQuestion)
          }
          let marks = extractMarksFromLine(line)
          if (!marks) {
            marks = findMarksInLines(lines, i + 1, 5)
          }
          const questionText = removeQuestionPrefix(line)
          currentQuestion = {
            questionNumber: String(qNumInt),
            questionText,
            marks,
            sourcePage: String(pageNumber),
            subQuestions: [],
          }
          currentSubQuestions = []
          expectedQuestionNumber = qNumInt + 1
          console.log(`  [TOP Q${qNumInt} p${pageNumber}] ${line.substring(0,60)}... marks=${marks}`)
          continue
        } else {
          console.log(`  [SKIP QNUM ${qNumInt} not expected ${expectedQuestionNumber} p${pageNumber}] ${line.substring(0,60)}...`)
        }
      }

      if (currentQuestion && line.length > 2) {
        currentQuestion.questionText += " " + line
        console.log(`  [CONT p${pageNumber}] ${line.substring(0,60)}...`)
      } else if (!currentQuestion && !isMetadataLine(line)) {
        console.log(`  [ORPHAN p${pageNumber}] ${line.substring(0,60)}...`)
      }
    }
  }

  if (currentQuestion) {
    currentQuestion.subQuestions = currentSubQuestions
    allQuestions.push(currentQuestion)
  }

  return allQuestions
}

async function debug() {
  const dataBuffer = readFileSync("./uploads/cns-winter-2023.pdf")
  
  const parser = new PDFParse({ data: dataBuffer })
  const screenshotResult = await parser.getScreenshot({})
  await parser.destroy()

  const worker = await createWorker("eng")
  
  const allPages = []
  for (const page of screenshotResult.pages) {
    const result = await worker.recognize(page.data)
    const text = result.data.text || ""
    allPages.push({ pageNumber: page.pageNumber, text: cleanText(text) })
  }
  await worker.terminate()

  const questions = processAllPages(allPages)
  
  console.log(`\n=== FINAL PARSED: ${questions.length} questions ===`)
  for (const q of questions) {
    console.log(`  Q${q.questionNumber} (p${q.sourcePage}) marks=${q.marks}: ${q.questionText.substring(0,80)}...`)
    for (const sq of q.subQuestions) {
      console.log(`    (${sq.label}) marks=${sq.marks}: ${sq.text.substring(0,60)}...`)
    }
  }
}

debug().catch(console.error)