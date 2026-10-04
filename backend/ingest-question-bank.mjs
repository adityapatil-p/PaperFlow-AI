/**
 * Question Bank Ingestion Script
 * 
 * Imports questions from Unit-wise Question Bank PDFs for:
 * - CNS (Cryptography & Network Security) - BTECHCSE701T
 * - BDA (Big Data Analytics) - BTECHCSE703T
 * 
 * Usage:
 *   node ingest-question-bank.mjs --subject=cns --pdf=./path/to/Unit_Wise_Que_Bank_CNS.pdf
 *   node ingest-question-bank.mjs --subject=bda --pdf=./path/to/BDA_QuestionBank.pdf
 * 
 * Idempotent: Uses subjectId + sourceDocumentId + questionNumber as unique key.
 * Re-running will skip duplicates and report counts.
 */

import mongoose from 'mongoose';
import 'dotenv/config';
import fs from 'fs';
import { PDFParse } from 'pdf-parse';
import { createWorker } from 'tesseract.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';

// Question schema (matches backend/src/models/Question.js)
const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true, trim: true },
  subjectId: { type: String, required: true, trim: true, index: true },
  sourcePaperId: { type: mongoose.Schema.Types.ObjectId, ref: 'PreviousPaper', default: null, index: true },
  sourceInstitution: { type: String, default: '', trim: true },
  sourceExamType: { type: String, default: '', trim: true },
  sourceSession: { type: String, default: '', trim: true },
  sourceYear: { type: Number, default: null },
  sourcePage: { type: String, default: '', trim: true },
  marks: { type: Number, required: true, min: 1 },
  unit: { type: String, default: '', trim: true, index: true },
  topic: { type: String, default: '', trim: true, index: true },
  bloomLevel: { 
    type: String, 
    enum: ['Unclassified', 'Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'],
    default: 'Unclassified',
    index: true 
  },
  courseOutcome: { type: String, default: 'Unmapped', trim: true, index: true },
  questionType: { 
    type: String, 
    enum: ['MCQ', 'Short Answer', 'Long Answer', 'Essay', 'Problem Solving', 'Case Study', 'Diagram', 'Derivation', 'Proof', 'Programming', 'Other'],
    default: 'Short Answer' 
  },
  questionNumber: { type: String, default: '', trim: true },
  extractionStatus: { 
    type: String, 
    enum: ['Manual', 'Extracted', 'Verified'],
    default: 'Manual' 
  },
  reviewStatus: { 
    type: String, 
    enum: ['Pending', 'Reviewed', 'Approved', 'Rejected'],
    default: 'Pending',
    index: true 
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
}, { timestamps: true });

const Question = mongoose.models.Question || mongoose.model('Question', questionSchema);

// Subject configurations
const SUBJECT_CONFIGS = {
  cns: {
    subjectId: 'cryptography-network-security',
    courseCode: 'BTECHCSE701T',
    institution: 'Nagpur Institute of Technology',
    university: 'RTM Nagpur University',
    academicSession: '2026-27 Odd Semester',
    sourceDocumentName: 'Unit Wise Question Bank CNS',
    sourceDocumentId: 'qb-cns-2026-27',
    units: [
      { number: 1, name: 'Introduction to Cryptography', expectedQuestions: 13 },
      { number: 2, name: 'Symmetric Key Cryptography', expectedQuestions: 10 },
      { number: 3, name: 'Asymmetric Key Cryptography', expectedQuestions: 12 },
      { number: 4, name: 'Message Integrity and Authentication', expectedQuestions: 10 },
      { number: 5, name: 'Network Security', expectedQuestions: 10 },
    ],
    courseOutcomes: [
      { code: 'CO1', description: 'Acquire knowledge about security goals, background of cryptographic mathematics and identification of its application.' },
      { code: 'CO2', description: 'Understand, analyze and implement the symmetric key algorithm.' },
      { code: 'CO3', description: 'Acquire knowledge about the background of mathematics of asymmetric key cryptography and understand and analyze asymmetric key encryption algorithms, digital signatures.' },
      { code: 'CO4', description: 'Analyze the concept of message integrity and the algorithms for checking the integrity of data.' },
      { code: 'CO5', description: 'Understand and analyze the existing cryptosystem used in networking.' },
    ],
  },
  bda: {
    subjectId: 'big-data-analytics',
    courseCode: 'BTECHCSE703T',
    institution: 'Nagpur Institute of Technology',
    university: 'RTM Nagpur University',
    academicSession: '2026-27 Odd Semester',
    sourceDocumentName: 'BDA Question Bank',
    sourceDocumentId: 'qb-bda-2026-27',
    units: [
      { number: 1, name: 'Introduction to Big Data', expectedQuestions: 11 },
      { number: 2, name: 'Big Data Analytics Tools and Technologies', expectedQuestions: 11 },
      { number: 3, name: 'Hadoop Foundation for Analytics', expectedQuestions: 11 },
      { number: 4, name: 'MapReduce and YARN Framework', expectedQuestions: 11 },
      { number: 5, name: 'NoSQL Databases', expectedQuestions: 11 },
    ],
    courseOutcomes: [
      { code: 'CO1', description: 'Understand Concept, characteristics, types of big data.' },
      { code: 'CO2', description: 'Build and maintain reliable, scalable, distributed systems with Apache Hadoop.' },
      { code: 'CO3', description: 'Apply Hadoop ecosystem components to solve real world problems.' },
      { code: 'CO4', description: 'Apply machine learning algorithm for big data analysis.' },
      { code: 'CO5', description: 'Implement Big Data Activities using Hive.' },
    ],
  },
};

// Parse command line arguments
const args = process.argv.slice(2).reduce((acc, arg) => {
  if (arg.startsWith('--')) {
    const [key, value] = arg.slice(2).split('=');
    acc[key] = value || true;
  }
  return acc;
}, {});

const SUBJECT_KEY = args.subject || 'cns';
const PDF_PATH = args.pdf;
const USER_ID = args.userId || '6abcdd431d5d826641442f80'; // Default test user

if (!PDF_PATH) {
  console.error('Error: --pdf argument required. Usage: node ingest-question-bank.mjs --subject=cns --pdf=./path/to/pdf');
  process.exit(1);
}

if (!SUBJECT_CONFIGS[SUBJECT_KEY]) {
  console.error(`Error: Unknown subject "${SUBJECT_KEY}". Valid: cns, bda`);
  process.exit(1);
}

const config = SUBJECT_CONFIGS[SUBJECT_KEY];

// Helper functions
function cleanText(text) {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \u00a0]{2,}/g, ' ')
    .trim();
}

function normalizeDuplicateKey(subjectId, sourceDocumentId, questionNumber, questionText) {
  const textSample = (questionText || '').substring(0, 100).toLowerCase().replace(/[^a-z0-9]/g, '');
  return `${subjectId}|${sourceDocumentId}|${questionNumber}|${textSample}`.slice(0, 200);
}

async function extractTextFromPdf(pdfPath) {
  const dataBuffer = fs.readFileSync(pdfPath);
  const parser = new PDFParse({ data: dataBuffer });
  try {
    const result = await parser.getText();
    await parser.destroy();
    return {
      numpages: result.totalPages || 1,
      text: result.text || '',
    };
  } catch (error) {
    await parser.destroy();
    throw error;
  }
}

async function extractTextViaOcr(pdfPath) {
  const dataBuffer = fs.readFileSync(pdfPath);
  const parser = new PDFParse({ data: dataBuffer });
  try {
    const screenshotResult = await parser.getScreenshot({});
    await parser.destroy();

    if (!screenshotResult.pages || screenshotResult.pages.length === 0) {
      throw new Error('PDF has no renderable pages');
    }

    let worker;
    try {
      worker = await createWorker('eng');
    } catch {
      throw new Error('OCR engine failed to initialize');
    }

    const ocrPages = [];
    for (const page of screenshotResult.pages) {
      try {
        const result = await worker.recognize(page.data);
        ocrPages.push({
          pageNumber: page.pageNumber,
          text: result.data.text || '',
          confidence: result.data.confidence,
        });
      } catch (err) {
        ocrPages.push({
          pageNumber: page.pageNumber,
          text: '',
          confidence: 0,
          error: err.message,
        });
      }
    }

    await worker.terminate();
    const fullText = ocrPages.map(p => p.text).join('\n');
    const hasUsableText = ocrPages.some(p => p.text && p.text.trim().length > 20);
    
    if (!hasUsableText) {
      throw new Error('OCR produced no usable text');
    }

    return {
      numpages: screenshotResult.pages.length,
      text: fullText,
    };
  } catch (error) {
    await parser.destroy();
    throw error;
  }
}

function parseQuestionBankText(text, config) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const questions = [];
  let currentUnit = null;
  let currentQuestion = null;
  let questionCounter = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Detect unit headers (e.g., "UNIT I", "Unit 1", "UNIT - 1", etc.)
    const unitMatch = line.match(/^UNIT\s*[-\s]?\s*([IVX]+|\d+)/i) || 
                      line.match(/^Unit\s*[-\s]?\s*([IVX]+|\d+)/i);
    if (unitMatch) {
      const unitNum = unitMatch[1].toUpperCase();
      const romanToNum = { 'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5 };
      const unitNumber = romanToNum[unitNum] || parseInt(unitNum, 10);
      const unitConfig = config.units.find(u => u.number === unitNumber);
      if (unitConfig) {
        currentUnit = unitConfig;
        questionCounter = 0;
        continue;
      }
    }

    // Detect question numbers (1., 2., Q1., Q.1, etc.)
    const qMatch = line.match(/^(\d{1,2})[.)]\s+/) || 
                   line.match(/^Q\.?\s*(\d{1,2})[.)]\s+/i) ||
                   line.match(/^Question\s+(\d{1,2})[.)]\s+/i);
    
    if (qMatch && currentUnit) {
      const qNum = parseInt(qMatch[1], 10);
      if (qNum >= 1 && qNum <= 20) {
        // Save previous question
        if (currentQuestion && currentQuestion.text.length > 10) {
          questions.push(currentQuestion);
        }
        
        questionCounter++;
        const questionText = line.replace(/^(\d{1,2})[.)]\s+/i, '')
          .replace(/^Q\.?\s*\d{1,2}[.)]\s+/i, '')
          .replace(/^Question\s+\d{1,2}[.)]\s+/i, '')
          .trim();
        
        // Try to extract marks from end of line
        let marks = null;
        const marksMatch = questionText.match(/\s*[\[\(]\s*(\d{1,2})\s*[\]\)]\s*$/) ||
                          questionText.match(/\s+(\d{1,2})\s*marks?\s*$/i) ||
                          questionText.match(/\s+(\d{1,2})\s*$/);
        if (marksMatch) {
          marks = parseInt(marksMatch[1], 10);
        }
        
        currentQuestion = {
          questionNumber: String(qNum),
          unit: currentUnit.name,
          unitNumber: currentUnit.number,
          text: questionText,
          marks: marks || 7, // Default to 7 marks if not specified
          subQuestions: [],
        };
        continue;
      }
    }

    // Detect sub-questions (a), (b), etc.)
    const subMatch = line.match(/^\(([a-z])\)\s+/) || 
                     line.match(/^([a-z])[.)]\s+/);
    if (subMatch && currentQuestion) {
      const subLabel = subMatch[1].toLowerCase();
      const subText = line.replace(/^\([a-z]\)\s+/i, '').replace(/^[a-z][.)]\s+/i, '').trim();
      
      let subMarks = null;
      const subMarksMatch = subText.match(/\s*[\[\(]\s*(\d{1,2})\s*[\]\)]\s*$/) ||
                           subText.match(/\s+(\d{1,2})\s*marks?\s*$/i);
      if (subMarksMatch) {
        subMarks = parseInt(subMarksMatch[1], 10);
      }
      
      if (subText.length > 5) {
        currentQuestion.subQuestions.push({
          label: subLabel,
          text: subText,
          marks: subMarks,
        });
      }
      continue;
    }

    // Continuation of question text
    if (currentQuestion && line.length > 2 && !line.match(/^(UNIT|Unit|Page|Note|Reference)/i)) {
      currentQuestion.text += ' ' + line;
    }
  }

  // Don't forget the last question
  if (currentQuestion && currentQuestion.text.length > 10) {
    questions.push(currentQuestion);
  }

  return questions;
}

function mapCOToQuestion(question, config) {
  // Map CO based on unit number (simplified mapping)
  // In reality, this should come from the PDF or a mapping table
  const unitCoMap = {};
  config.units.forEach((unit, idx) => {
    // Distribute COs across units
    unitCoMap[unit.number] = config.courseOutcomes[idx % config.courseOutcomes.length].code;
  });
  return unitCoMap[question.unitNumber] || 'Unmapped';
}

async function checkDuplicate(subjectId, sourceDocumentId, questionNumber, questionText) {
  const key = normalizeDuplicateKey(subjectId, sourceDocumentId, questionNumber, questionText);
  const existing = await Question.findOne({
    subjectId,
    sourceInstitution: config.institution,
    questionNumber,
    questionText: { $regex: escapeRegex(questionText.substring(0, 100)), $options: 'i' },
  });
  return !!existing;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function ingestQuestions(questions, config, userId) {
  let inserted = 0;
  let skipped = 0;
  const errors = [];

  for (const q of questions) {
    try {
      const isDuplicate = await checkDuplicate(config.subjectId, config.sourceDocumentId, q.questionNumber, q.text);
      if (isDuplicate) {
        skipped++;
        continue;
      }

      const fullText = q.subQuestions.length > 0
        ? q.text + '\n' + q.subQuestions.map(sq => `(${sq.label}) ${sq.text}`).join('\n')
        : q.text;

      const co = mapCOToQuestion(q, config);

      await Question.create({
        questionText: fullText,
        subjectId: config.subjectId,
        sourcePaperId: null, // Question Bank is not a PreviousPaper
        sourceInstitution: config.institution,
        sourceExamType: 'Question Bank',
        sourceSession: '2026-27 Odd',
        sourceYear: 2026,
        sourcePage: '',
        marks: q.marks,
        unit: q.unit,
        topic: '',
        bloomLevel: 'Unclassified',
        courseOutcome: co,
        questionType: 'Short Answer',
        questionNumber: q.questionNumber,
        extractionStatus: 'Manual',
        reviewStatus: 'Pending',
        createdBy: new mongoose.Types.ObjectId(userId),
      });

      inserted++;
    } catch (error) {
      errors.push({ questionNumber: q.questionNumber, error: error.message });
    }
  }

  return { inserted, skipped, errors };
}

async function main() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Verify PDF exists
    if (!fs.existsSync(PDF_PATH)) {
      console.error(`Error: PDF not found at ${PDF_PATH}`);
      process.exit(1);
    }

    console.log(`\n=== Ingesting ${config.subjectId.toUpperCase()} Question Bank ===`);
    console.log(`Source: ${config.sourceDocumentName}`);
    console.log(`PDF: ${PDF_PATH}`);
    console.log(`Expected units: ${config.units.length}`);
    console.log(`Expected total questions: ${config.units.reduce((sum, u) => sum + u.expectedQuestions, 0)}`);

    // Extract text
    console.log('\n--- Extracting text from PDF ---');
    let pdfData;
    try {
      pdfData = await extractTextFromPdf(PDF_PATH);
      console.log(`Pages: ${pdfData.numpages}, Text length: ${pdfData.text.length}`);
      
      if (!pdfData.text || pdfData.text.trim().length < 100) {
        console.log('Text too short, trying OCR...');
        pdfData = await extractTextViaOcr(PDF_PATH);
        console.log(`OCR Pages: ${pdfData.numpages}, Text length: ${pdfData.text.length}`);
      }
    } catch (error) {
      console.error('Failed to extract text:', error.message);
      process.exit(1);
    }

    // Parse questions
    console.log('\n--- Parsing questions ---');
    const questions = parseQuestionBankText(pdfData.text, config);
    console.log(`Parsed ${questions.length} questions`);

    // Show unit distribution
    const unitCounts = {};
    for (const q of questions) {
      unitCounts[q.unit] = (unitCounts[q.unit] || 0) + 1;
    }
    console.log('\nUnit distribution:');
    for (const unit of config.units) {
      const count = unitCounts[unit.name] || 0;
      const status = count === unit.expectedQuestions ? '✓' : (count > 0 ? '⚠' : '✗');
      console.log(`  ${status} Unit ${unit.number} (${unit.name}): ${count}/${unit.expectedQuestions}`);
    }

    // Ingest
    console.log('\n--- Ingesting questions (idempotent) ---');
    const result = await ingestQuestions(questions, config, USER_ID);
    
    console.log('\n=== RESULTS ===');
    console.log(`Inserted: ${result.inserted}`);
    console.log(`Skipped (duplicates): ${result.skipped}`);
    console.log(`Errors: ${result.errors.length}`);
    
    if (result.errors.length > 0) {
      console.log('\nErrors:');
      for (const err of result.errors) {
        console.log(`  Q${err.questionNumber}: ${err.error}`);
      }
    }

    // Verify final count
    const finalCount = await Question.countDocuments({ subjectId: config.subjectId });
    console.log(`\nFinal ${config.subjectId} question count in DB: ${finalCount}`);

    await mongoose.disconnect();
    console.log('\nDone!');
  } catch (error) {
    console.error('Fatal error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

main();