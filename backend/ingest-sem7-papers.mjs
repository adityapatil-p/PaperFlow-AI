import mongoose from 'mongoose';
import 'dotenv/config';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { PDFParse } from "pdf-parse";
import { createWorker } from "tesseract.js";

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';

const questionSchema = new mongoose.Schema({}, { strict: false });
const previousPaperSchema = new mongoose.Schema({}, { strict: false });
const userSchema = new mongoose.Schema({}, { strict: false });

const Question = mongoose.model('Question', questionSchema);
const PreviousPaper = mongoose.model('PreviousPaper', previousPaperSchema);
const User = mongoose.model('User', userSchema);

const EXTRACTION_STATUS = "Extracted";
const REVIEW_STATUS = "Pending";
const BLOOM_LEVEL_DEFAULT = "Unclassified";
const COURSE_OUTCOME_DEFAULT = "Unmapped";
const QUESTION_TYPE_DEFAULT = "Short Answer";

const DOWNLOAD_DIR = join(process.cwd(), 'downloads');
if (!existsSync(DOWNLOAD_DIR)) {
  mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

const PAPERS = [
  {
    subjectId: 'cryptography-network-security',
    subjectName: 'Cryptography and Network Security',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://www.rtmnuonline.com/papers/btech-cse-ct-comp-7-sem-cryptography-and-network-security-2876-winter-2023.pdf',
    sourceName: 'RTMNUOnline',
    filename: 'cns-winter-2023.pdf',
    totalMarks: 70,
  },
  {
    subjectId: 'deep-learning',
    subjectName: 'Deep Learning',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://semester7.parapalli.dev/past-papers/winter23/Program%20Elective-IV%20-%20Deep%20Learning.pdf',
    sourceName: 'Semester7 Archive',
    filename: 'deep-learning-winter-2023.pdf',
    totalMarks: 70,
  },
  {
    subjectId: 'gaming-architecture',
    subjectName: 'Gaming Architecture',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://semester7.parapalli.dev/past-papers/winter23/Program%20Elective-IV%20-%20Gaming%20Architecture.pdf',
    sourceName: 'Semester7 Archive',
    filename: 'gaming-architecture-winter-2023.pdf',
    totalMarks: 70,
  },
  {
    subjectId: 'optimization-technique',
    subjectName: 'Optimization Technique',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://semester7.parapalli.dev/past-papers/winter23/Program%20Elective-IV%20-%20Optimization%20Techniques.pdf',
    sourceName: 'Semester7 Archive',
    filename: 'optimization-technique-winter-2023.pdf',
    totalMarks: 70,
  },
  {
    subjectId: 'salesforce-technology',
    subjectName: 'Salesforce Technology',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://semester7.parapalli.dev/past-papers/winter23/Program%20Elective-IV%20-%20Salesforce%20Technology%20-%20Salesforce.pdf',
    sourceName: 'Semester7 Archive',
    filename: 'salesforce-technology-winter-2023.pdf',
    totalMarks: 70,
  },
  {
    subjectId: 'big-data-analytics',
    subjectName: 'Big Data Analytics',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://semester7.parapalli.dev/past-papers/winter23/Program%20Elective-V%20-%20Big%20Data%20Analytics.pdf',
    sourceName: 'Semester7 Archive',
    filename: 'big-data-analytics-winter-2023.pdf',
    totalMarks: 70,
  },
  {
    subjectId: 'mobile-computing',
    subjectName: 'Mobile Computing',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://semester7.parapalli.dev/past-papers/winter23/Program%20Elective-V%20-%20Mobile%20Computing.pdf',
    sourceName: 'Semester7 Archive',
    filename: 'mobile-computing-winter-2023.pdf',
    totalMarks: 70,
  },
  {
    subjectId: 'natural-language-processing',
    subjectName: 'Natural Language Processing',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://semester7.parapalli.dev/past-papers/winter23/Program%20Elective-V%20-%20Natural%20Language%20Processing.pdf',
    sourceName: 'Semester7 Archive',
    filename: 'nlp-winter-2023.pdf',
    totalMarks: 70,
  },
  {
    subjectId: 'java-programming',
    subjectName: 'Java Programming',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://semester7.parapalli.dev/past-papers/winter23/open-electives/CSE%20-%20Open%20Elective-II%20-%20Java%20Programming.pdf',
    sourceName: 'Semester7 Archive',
    filename: 'java-programming-winter-2023.pdf',
    totalMarks: 70,
  },
  {
    subjectId: 'python-programming',
    subjectName: 'Python Programming',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://semester7.parapalli.dev/past-papers/winter23/open-electives/CSE%20-%20Open%20Elective-II%20-%20Python%20Programming.pdf',
    sourceName: 'Semester7 Archive',
    filename: 'python-programming-winter-2023.pdf',
    totalMarks: 70,
  },
  {
    subjectId: 'basics-dbms',
    subjectName: 'Basics of Database Management System',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    institution: 'RTMNU',
    institutionType: 'University',
    university: 'Rashtrasant Tukadoji Maharaj Nagpur University',
    branchFull: 'B.Tech Computer Science and Engineering',
    scheme: 'CBCS',
    sourceUrl: 'https://www.rtmnuonline.com/papers/btech-cse-ct-comp-7-sem-basics-of-database-management-system-2886-winter-2023.pdf',
    sourceName: 'RTMNUOnline',
    filename: 'basics-dbms-winter-2023.pdf',
    totalMarks: 70,
  },
];

function cleanText(text) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\t/g, " ")
    .replace(/\u00a0/g, " ")
    .replace(/[ \u00a0]{2,}/g, " ")
    .trim();
}

function isMetadataLine(line) {
  const trimmed = line.trim().toLowerCase();
  if (!trimmed) return true;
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
  ];
  return metadataPatterns.some((p) => p.test(trimmed));
}

function normalizeQuestionNumber(raw) {
  if (!raw) return null;
  const trimmed = raw.trim();
  const match = trimmed.match(/^(\d{1,2})/);
  if (match) {
    const num = parseInt(match[1], 10);
    if (num >= 1 && num <= 20) return String(num);
  }
  const ocrArtifacts = {
    'Pa': '6',
    'Oy': '9',
    'oy': '9',
    '2%': '2',
    '3.5': '3',
    '4 9': '4',
    '4  9': '4',
  };
  if (ocrArtifacts[trimmed]) return ocrArtifacts[trimmed];
  if (/^\d+[.)]/.test(trimmed)) {
    const num = parseInt(trimmed, 10);
    if (num >= 1 && num <= 20) return String(num);
  }
  return null;
}

function extractQuestionNumber(line) {
  const patterns = [
    /^(\d{1,2})[.)]\s+/,
    /^Q\s*\.\s*(\d{1,2})[.)]\s+/i,
    /^Q\s*(\d{1,2})[.)]\s+/i,
    /^Question\s+(\d{1,2})[.)]\s+/i,
    /^(Pa|Oy|oy|2%|3\.5|4\s+9)/i,
  ];
  for (const pattern of patterns) {
    const match = line.match(pattern);
    if (match) {
      return normalizeQuestionNumber(match[1] || match[0]);
    }
  }
  return null;
}

function extractMarksFromLine(line) {
  const marksMatch = line.match(/\s(\d{1,2})\s*$/);
  if (marksMatch) {
    const marks = Number(marksMatch[1]);
    if (marks > 0 && marks <= 20) return marks;
  }
  const bracketMarks = line.match(/[\[\(]\s*(\d{1,2})\s*[\]\)]\s*$/);
  if (bracketMarks) {
    const marks = Number(bracketMarks[1]);
    if (marks > 0 && marks <= 20) return marks;
  }
  const trailingCommaMarks = line.match(/,\s*(\d{1,2})\s*$/);
  if (trailingCommaMarks) {
    const marks = Number(trailingCommaMarks[1]);
    if (marks > 0 && marks <= 20) return marks;
  }
  const inlineMarks = line.match(/\b(\d{1,2})\s*marks?\b/i);
  if (inlineMarks) {
    const marks = Number(inlineMarks[1]);
    if (marks > 0 && marks <= 20) return marks;
  }
  return null;
}

function findMarksInLines(lines, startIdx, maxLookahead = 5) {
  for (let i = startIdx; i < Math.min(lines.length, startIdx + maxLookahead); i++) {
    const marks = extractMarksFromLine(lines[i]);
    if (marks) return marks;
  }
  return null;
}

function isSubQuestionLine(line) {
  const trimmed = line.trim();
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
  ];
  for (const { pattern, group, label, numeric } of subPatterns) {
    const match = trimmed.match(pattern);
    if (match) {
      if (group && match[group]) return match[group].toLowerCase();
      if (label) return label;
      if (numeric && match[1]) return match[1];
    }
  }
  return null;
}

function removeQuestionPrefix(line) {
  return line
    .replace(/^(\d{1,2})[.)]\s+/i, "")
    .replace(/^Q\s*\.\s*\d{1,2}[.)]\s+/i, "")
    .replace(/^Q\s*\d{1,2}[.)]\s+/i, "")
    .replace(/^Question\s+\d{1,2}[.)]\s+/i, "")
    .replace(/^(Pa|Oy|oy|2%|3\.5|4\s+9)\b\s*/i, "")
    .trim();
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
    .trim();
}

function processAllPages(pages) {
  const allQuestions = [];
  let currentQuestion = null;
  let currentSubQuestions = [];
  let expectedQuestionNumber = 1;
  let foundFirstQuestion = false;

  for (const pageData of pages) {
    const { pageNumber, text } = pageData;
    const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (isMetadataLine(line)) {
        continue;
      }

      const qNum = extractQuestionNumber(line);
      const subLabel = isSubQuestionLine(line);

      if (!foundFirstQuestion) {
        if (qNum === '1') {
          foundFirstQuestion = true;
        } else {
          continue;
        }
      }

      if (currentQuestion && subLabel !== null) {
        let marks = extractMarksFromLine(line);
        if (!marks) {
          marks = findMarksInLines(lines, i + 1, 5);
        }
        const subText = removeSubQuestionPrefix(line);
        if (subText.length > 2) {
          currentSubQuestions.push({
            label: subLabel,
            text: subText,
            marks,
          });
        }
        continue;
      }

      if (qNum !== null) {
        const qNumInt = parseInt(qNum, 10);
        
        const isExpectedQuestion = qNumInt === expectedQuestionNumber;
        const isNextQuestion = qNumInt === expectedQuestionNumber + 1;
        const isAlternativeQuestion = qNumInt === expectedQuestionNumber - 1;
        
        if (isExpectedQuestion || isNextQuestion || isAlternativeQuestion) {
          if (currentQuestion) {
            currentQuestion.subQuestions = currentSubQuestions;
            allQuestions.push(currentQuestion);
          }
          let marks = extractMarksFromLine(line);
          if (!marks) {
            marks = findMarksInLines(lines, i + 1, 5);
          }
          const questionText = removeQuestionPrefix(line);
          currentQuestion = {
            questionNumber: String(qNumInt),
            questionText,
            marks,
            sourcePage: String(pageNumber),
            subQuestions: [],
          };
          currentSubQuestions = [];
          expectedQuestionNumber = qNumInt + 1;
          continue;
        }
      }

      if (currentQuestion && line.length > 2) {
        currentQuestion.questionText += " " + line;
      }
    }
  }

  if (currentQuestion) {
    currentQuestion.subQuestions = currentSubQuestions;
    allQuestions.push(currentQuestion);
  }

  return allQuestions;
}

function inferMissingMarks(questions) {
  const marksFromQuestions = questions
    .map(q => q.marks)
    .filter(m => m !== null && m > 0);
  
  if (marksFromQuestions.length === 0) return questions;
  
  const marksCounts = {};
  for (const m of marksFromQuestions) {
    marksCounts[m] = (marksCounts[m] || 0) + 1;
  }
  
  let dominantMarks = null;
  let maxCount = 0;
  for (const [marks, count] of Object.entries(marksCounts)) {
    if (count > maxCount) {
      maxCount = count;
      dominantMarks = parseInt(marks, 10);
    }
  }
  
  if (dominantMarks && maxCount >= Math.ceil(questions.length * 0.5)) {
    for (const q of questions) {
      if (q.marks === null) {
        q.marks = dominantMarks;
      }
      for (const sq of q.subQuestions) {
        if (sq.marks === null) {
          sq.marks = dominantMarks;
        }
      }
    }
  }
  
  return questions;
}

function filterValidQuestions(questions) {
  return questions.filter((q) => {
    const text = q.questionText.trim();
    if (!text || text.length < 15) return false;
    if (/^\d+$/.test(text)) return false;
    if (isMetadataLine(text)) return false;
    if (/^(pa|oy|ft|pmrw|hitps)/i.test(text)) return false;
    if (/^solve question/i.test(text)) return false;
    if (/^or questions?/i.test(text)) return false;
    return true;
  });
}

function normalizeDuplicateKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 80);
}

function deduplicateQuestions(questions) {
  const seen = new Set();

  return questions.filter((question) => {
    const key = normalizeDuplicateKey(question.questionNumber);
    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function parseQuestionsFromPages(pages) {
  const allQuestions = processAllPages(pages);
  const withInferredMarks = inferMissingMarks(allQuestions);
  const validQuestions = filterValidQuestions(withInferredMarks);
  return deduplicateQuestions(validQuestions);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function checkDuplicateQuestion(sourcePaperId, questionNumber, questionText, userId) {
  const escapedText = escapeRegex(questionText.substring(0, 50));
  const existing = await Question.findOne({
    sourcePaperId: new mongoose.Types.ObjectId(sourcePaperId),
    questionNumber,
    questionText: { $regex: escapedText, $options: "i" },
    createdBy: userId,
  });
  return !!existing;
}

async function saveQuestions(questions, sourceInfo, userId) {
  const created = [];
  const skipped = [];

  for (const q of questions) {
    const questionTextForDupCheck = q.questionText.substring(0, 100);
    const isDuplicate = await checkDuplicateQuestion(
      sourceInfo.sourcePaperId,
      q.questionNumber,
      questionTextForDupCheck,
      userId
    );
    if (isDuplicate) {
      skipped.push({ questionNumber: q.questionNumber, reason: "duplicate" });
      continue;
    }

    const fullQuestionText = q.subQuestions.length > 0
      ? q.questionText + "\n" + q.subQuestions.map((sq) => `(${sq.label}) ${sq.text}`).join("\n")
      : q.questionText;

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
    });

    created.push(questionDoc);
  }

  return { created, skipped };
}

async function extractTextFromPdfBuffer(dataBuffer) {
  const parser = new PDFParse({ data: dataBuffer });
  try {
    const result = await parser.getText();
    await parser.destroy();
    return {
      numpages: result.totalPages || 1,
      text: result.text || "",
    };
  } catch (error) {
    await parser.destroy();
    throw error;
  }
}

async function extractTextViaOcr(dataBuffer) {
  const parser = new PDFParse({ data: dataBuffer });
  try {
    const screenshotResult = await parser.getScreenshot({});
    await parser.destroy();

    if (!screenshotResult.pages || screenshotResult.pages.length === 0) {
      return {
        success: false,
        error: "PDF has no renderable pages.",
        requiresOcr: true,
        pages: 0,
      };
    }

    let worker;
    try {
      worker = await createWorker("eng");
    } catch {
      return {
        success: false,
        error: "OCR engine failed to initialize. Tesseract.js worker not available.",
        requiresOcr: true,
        pages: screenshotResult.pages.length,
      };
    }

    const ocrPages = [];
    for (const page of screenshotResult.pages) {
      try {
        const result = await worker.recognize(page.data);
        const text = result.data.text || "";
        ocrPages.push({
          pageNumber: page.pageNumber,
          text: text,
          confidence: result.data.confidence,
        });
      } catch (err) {
        ocrPages.push({
          pageNumber: page.pageNumber,
          text: "",
          confidence: 0,
          error: err.message,
        });
      }
    }

    await worker.terminate();

    const fullText = ocrPages.map((p) => p.text).join("\n");
    const hasUsableText = ocrPages.some((p) => p.text && p.text.trim().length > 20);

    return {
      success: hasUsableText,
      numpages: screenshotResult.pages.length,
      text: fullText,
      ocrPages: ocrPages,
      requiresOcr: false,
    };
  } catch (error) {
    await parser.destroy();
    return {
      success: false,
      error: "OCR processing failed: " + error.message,
      requiresOcr: true,
      pages: 0,
    };
  }
}

async function downloadPdf(url, filepath) {
  console.log(`  Downloading from ${url}...`);
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    writeFileSync(filepath, buffer);
    console.log(`  Downloaded ${buffer.length} bytes to ${filepath}`);
    return buffer;
  } catch (error) {
    console.error(`  Failed to download: ${error.message}`);
    throw error;
  }
}

async function extractQuestionsFromPdfBuffer(dataBuffer, sourceInfo, userId) {
  let pdfData = await extractTextFromPdfBuffer(dataBuffer);

  let ocrUsed = false;
  let ocrPages = [];

  if (!pdfData.text || pdfData.text.trim().length < 50) {
    console.log(`  Text extraction yielded <50 chars, attempting OCR...`);
    const ocrResult = await extractTextViaOcr(dataBuffer);

    if (!ocrResult.success) {
      return {
        success: false,
        error: ocrResult.error || "OCR extraction failed.",
        requiresOcr: ocrResult.requiresOcr || true,
        pages: ocrResult.pages || 1,
        extractedCount: 0,
      };
    }

    pdfData = {
      numpages: ocrResult.numpages,
      text: ocrResult.text,
    };
    ocrPages = ocrResult.ocrPages || [];
    ocrUsed = true;
  } else {
    ocrPages = [{ pageNumber: 1, text: pdfData.text, confidence: 100 }];
  }

  const pages = ocrPages.length > 0 
    ? ocrPages.map((p) => ({ pageNumber: p.pageNumber, text: cleanText(p.text) }))
    : [{ pageNumber: 1, text: cleanText(pdfData.text || "") }];

  const parsedQuestions = parseQuestionsFromPages(pages);

  const candidateCount = pages.reduce((sum, p) => {
    const lines = p.text.split("\n");
    return sum + lines.filter((l) => extractQuestionNumber(l) !== null).length;
  }, 0);

  const { created, skipped } = await saveQuestions(parsedQuestions, sourceInfo, userId);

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
  };
}

async function run() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(uri);
  console.log('Connected');

  const user = await User.findOne({});
  if (!user) {
    console.error('No user found in database. Please create a user first.');
    process.exit(1);
  }
  const userId = user._id;
  console.log(`Using user: ${userId}`);

  const results = {
    papers: { downloaded: 0, failed: 0, processed: 0 },
    questions: { extracted: 0, inserted: 0, duplicatesSkipped: 0, reviewRequired: 0 },
    bySubject: {},
    generation: { cnsAvailable: 0, cnsSelected: 0, finalMarks: 0, duplicates: 0, provenanceOk: false },
  };

  for (const paper of PAPERS) {
    console.log(`\n=== Processing: ${paper.subjectName} (${paper.session} ${paper.year}) ===`);
    
    const filepath = join(DOWNLOAD_DIR, paper.filename);
    let dataBuffer;

    try {
      dataBuffer = await downloadPdf(paper.sourceUrl, filepath);
      results.papers.downloaded++;
    } catch (error) {
      console.log(`  FAILED to download ${paper.subjectName}: ${error.message}`);
      results.papers.failed++;
      continue;
    }

    let previousPaper = await PreviousPaper.findOne({
      subjectId: paper.subjectId,
      year: paper.year,
      session: paper.session,
      examType: paper.examType,
      createdBy: userId,
    });

    if (!previousPaper) {
      previousPaper = await PreviousPaper.create({
        title: `${paper.subjectName} - ${paper.session} ${paper.year}`,
        subjectId: paper.subjectId,
        courseCode: '',
        examType: paper.examType,
        session: paper.session,
        year: paper.year,
        sourceUrl: paper.sourceUrl,
        sourceName: paper.sourceName,
        verified: true,
        institution: paper.institution,
        institutionType: paper.institutionType,
        university: paper.university,
        branchFull: paper.branchFull,
        scheme: paper.scheme,
        totalMarks: paper.totalMarks,
        verificationNote: `Downloaded from ${paper.sourceName}`,
        createdBy: userId,
      });
      console.log(`  Created PreviousPaper: ${previousPaper._id}`);
    } else {
      console.log(`  Using existing PreviousPaper: ${previousPaper._id}`);
    }

    const sourceInfo = {
      sourcePaperId: previousPaper._id.toString(),
      subjectId: paper.subjectId,
      sourceInstitution: paper.institution,
      sourceExamType: paper.examType,
      sourceSession: paper.session,
      sourceYear: paper.year,
    };

    console.log(`  Extracting questions...`);
    const result = await extractQuestionsFromPdfBuffer(dataBuffer, sourceInfo, userId);

    if (!result.success) {
      console.log(`  Extraction failed: ${result.error}`);
      results.papers.failed++;
      continue;
    }

    results.papers.processed++;
    results.questions.extracted += result.parsedQuestions;
    results.questions.inserted += result.extractedCount;
    results.questions.duplicatesSkipped += result.skippedCount;
    results.questions.reviewRequired += result.requiresReview ? result.extractedCount : 0;

    results.bySubject[paper.subjectId] = {
      subjectName: paper.subjectName,
      parsedQuestions: result.parsedQuestions,
      extractedCount: result.extractedCount,
      skippedCount: result.skippedCount,
      pages: result.pages,
      ocrUsed: result.ocrUsed,
      questions: result.questions,
    };

    console.log(`  Results: ${result.parsedQuestions} parsed, ${result.extractedCount} inserted, ${result.skippedCount} skipped, ${result.pages} pages, OCR: ${result.ocrUsed}`);
  }

  console.log('\n=== VERIFICATION: CNS Generation Test ===');
  const cnsQuestions = await Question.find({
    subjectId: 'cryptography-network-security',
    createdBy: userId,
  });
  console.log(`CNS questions in DB: ${cnsQuestions.length}`);

  results.generation.cnsAvailable = cnsQuestions.length;

  const validQuestions = cnsQuestions.filter(q => Number(q.marks ?? 0) > 0 && q.questionText?.trim());
  console.log(`CNS valid questions: ${validQuestions.length}`);

  const totalAvailableMarks = validQuestions.reduce((sum, q) => sum + Number(q.marks ?? 0), 0);
  console.log(`CNS total available marks: ${totalAvailableMarks}`);

  const targetMarks = 70;
  const sorted = [...validQuestions].sort((a, b) => (Number(b.marks ?? 0) - Number(a.marks ?? 0)));
  const chosen = [];
  let total = 0;

  for (const question of sorted) {
    const marks = Number(question.marks ?? 0);
    if (total + marks > targetMarks && total !== targetMarks) {
      continue;
    }
    chosen.push(question);
    total += marks;
    if (total >= targetMarks) break;
  }

  console.log(`CNS selected questions: ${chosen.length}, total marks: ${total}`);
  
  const questionIds = chosen.map(q => q._id.toString());
  console.log(`Selected question IDs: ${questionIds.join(', ')}`);

  const sourcePaperIds = [...new Set(chosen.map(q => q.sourcePaperId?.toString()))];
  console.log(`Source paper IDs: ${sourcePaperIds.join(', ')}`);

  const subjectIds = [...new Set(chosen.map(q => q.subjectId))];
  console.log(`Subject IDs: ${subjectIds.join(', ')}`);

  const duplicateIds = questionIds.filter((id, index) => questionIds.indexOf(id) !== index);
  console.log(`Duplicate question IDs: ${duplicateIds.length > 0 ? duplicateIds.join(', ') : 'none'}`);

  results.generation.cnsSelected = chosen.length;
  results.generation.finalMarks = total;
  results.generation.duplicates = duplicateIds.length;
  results.generation.provenanceOk = sourcePaperIds.length > 0 && sourcePaperIds.every(id => id);

  console.log('\n=== SUMMARY ===');
  console.log(JSON.stringify(results, null, 2));

  writeFileSync(
    join(process.cwd(), 'ingestion-report.json'),
    JSON.stringify(results, null, 2)
  );
  console.log('\nReport saved to ingestion-report.json');

  await mongoose.disconnect();
}

run().catch(e => { console.error(e); process.exit(1); });