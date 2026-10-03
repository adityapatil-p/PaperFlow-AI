import mongoose from 'mongoose';
import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';

const questionSchema = new mongoose.Schema({}, { strict: false });
const Question = mongoose.models.Question || mongoose.model('Question', questionSchema);

async function run() {
  await mongoose.connect(uri);
  console.log('Connected');

  // Check the garbage CNS record
  const garbage = await Question.findOne({ subjectId: 'cryptography-network-security', questionNumber: '' }).lean();
  console.log('\n=== Garbage CNS Record ===');
  console.log(garbage);

  // Check optimization-technique null marks
  const opt = await Question.find({ subjectId: 'optimization-technique' }).sort({ questionNumber: 1 }).lean();
  console.log('\n=== Optimization Technique ===');
  for (const q of opt) {
    console.log(`Q${q.questionNumber} | marks: ${q.marks} | text: ${q.questionText.substring(0,80)}...`);
  }

  // Check salesforce-technology null marks
  const sf = await Question.find({ subjectId: 'salesforce-technology' }).sort({ questionNumber: 1 }).lean();
  console.log('\n=== Salesforce Technology ===');
  for (const q of sf) {
    console.log(`Q${q.questionNumber} | marks: ${q.marks} | text: ${q.questionText.substring(0,80)}...`);
  }

  // Check mobile-computing
  const mc = await Question.find({ subjectId: 'mobile-computing' }).sort({ questionNumber: 1 }).lean();
  console.log('\n=== Mobile Computing ===');
  for (const q of mc) {
    console.log(`Q${q.questionNumber} | marks: ${q.marks} | text: ${q.questionText.substring(0,80)}...`);
  }

  await mongoose.disconnect();
}

run().catch(e => { console.error(e); process.exit(1); });