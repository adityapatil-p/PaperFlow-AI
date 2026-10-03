import mongoose from 'mongoose';
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extractQuestionsFromPdfBuffer } from './src/services/extraction.service.js';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';

const questionSchema = new mongoose.Schema({}, { strict: false });
const previousPaperSchema = new mongoose.Schema({}, { strict: false });
const userSchema = new mongoose.Schema({}, { strict: false });

const Question = mongoose.models.Question || mongoose.model('Question', questionSchema);
const PreviousPaper = mongoose.models.PreviousPaper || mongoose.model('PreviousPaper', previousPaperSchema);
const User = mongoose.models.User || mongoose.model('User', userSchema);

async function run() {
  await mongoose.connect(uri);
  console.log('Connected');

  const user = await User.findOne({});
  if (!user) {
    console.error('No user found');
    process.exit(1);
  }
  const userId = user._id;

  // Find the PreviousPaper for Mobile Computing Winter 2023
  const paper = await PreviousPaper.findOne({
    subjectId: 'mobile-computing',
    year: 2023,
    session: 'Winter',
    examType: 'Regular',
    createdBy: userId,
  });
  if (!paper) {
    console.error('PreviousPaper not found');
    process.exit(1);
  }
  console.log(`Found paper: ${paper._id}`);

  // Delete existing questions for this paper to re-ingest
  const del = await Question.deleteMany({ sourcePaperId: paper._id, createdBy: userId });
  console.log(`Deleted ${del.deletedCount} existing questions for this paper`);

  const filepath = join(process.cwd(), 'downloads', 'mobile-computing-winter-2023.pdf');
  const dataBuffer = readFileSync(filepath);

  const sourceInfo = {
    sourcePaperId: paper._id.toString(),
    subjectId: 'mobile-computing',
    sourceInstitution: paper.institution,
    sourceExamType: paper.examType,
    sourceSession: paper.session,
    sourceYear: paper.year,
  };

  console.log('Extracting questions...');
  const result = await extractQuestionsFromPdfBuffer(dataBuffer, sourceInfo, userId);

  if (!result.success) {
    console.error('Extraction failed:', result.error);
  } else {
    console.log('Extraction result:', {
      pages: result.pages,
      ocrUsed: result.ocrUsed,
      candidateQuestions: result.candidateQuestions,
      parsedQuestions: result.parsedQuestions,
      extractedCount: result.extractedCount,
      skippedCount: result.skippedCount,
    });
    for (const q of result.questions) {
      console.log(`  Q${q.questionNumber} marks=${q.marks} page=${q.sourcePage}`);
    }
  }

  await mongoose.disconnect();
}

run().catch(e => { console.error(e); process.exit(1); });