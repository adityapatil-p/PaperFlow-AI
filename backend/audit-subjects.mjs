import mongoose from 'mongoose';
import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';

const questionSchema = new mongoose.Schema({}, { strict: false });
const Question = mongoose.models.Question || mongoose.model('Question', questionSchema);

const SUBJECTS = [
  'cryptography-network-security',
  'deep-learning',
  'gaming-architecture',
  'optimization-technique',
  'salesforce-technology',
  'big-data-analytics',
  'mobile-computing',
  'natural-language-processing',
  'java-programming',
  'python-programming',
  'basics-dbms',
  'software-engineering',
  'cryptography-network-security-lab',
];

async function run() {
  await mongoose.connect(uri);
  console.log('Connected');

  for (const subj of SUBJECTS) {
    const qs = await Question.find({ subjectId: subj }).lean();
    const total = qs.length;
    const withMarks = qs.filter(q => q.marks !== null && q.marks !== undefined && Number(q.marks) > 0).length;
    const nullMarks = qs.filter(q => q.marks === null || q.marks === undefined).length;
    const withSource = qs.filter(q => q.sourcePaperId && q.sourcePaperId.toString().length > 0).length;
    const emptyNum = qs.filter(q => !q.questionNumber || q.questionNumber === '').length;
    // duplicates by questionNumber
    const counts = {};
    for (const q of qs) {
      const key = q.questionNumber || 'none';
      counts[key] = (counts[key] || 0) + 1;
    }
    const duplicateGroups = Object.values(counts).filter(c => c > 1).length;
    const marksVals = qs.map(q => Number(q.marks)).filter(m => !isNaN(m) && m > 0);
    const minMark = marksVals.length ? Math.min(...marksVals) : null;
    const maxMark = marksVals.length ? Math.max(...marksVals) : null;
    const totalMarksAvailable = marksVals.reduce((s,m)=>s+m,0);
    // can we generate 70?
    const validQs = qs.filter(q => Number(q.marks ?? 0) > 0 && q.questionText?.trim());
    let can70 = false;
    if (validQs.length > 0) {
      const sorted = [...validQs].sort((a,b)=> (Number(b.marks??0)-Number(a.marks??0)));
      let sum=0;
      for (const q of sorted) {
        if (sum + Number(q.marks) > 70 && sum !== 70) continue;
        sum += Number(q.marks);
        if (sum >= 70) { can70 = true; break; }
      }
    }
    const reason = !can70 ? (totalMarksAvailable < 70 ? `Total available marks ${totalMarksAvailable} < 70` : (withMarks===0 ? 'No questions with marks' : 'Combination cannot reach exactly 70')) : '';

    console.log(`\n=== ${subj} ===`);
    console.log(`Total questions: ${total}`);
    console.log(`With valid marks (>0): ${withMarks}`);
    console.log(`Null marks: ${nullMarks}`);
    console.log(`With sourcePaperId: ${withSource}`);
    console.log(`Empty questionNumber: ${emptyNum}`);
    console.log(`Duplicate questionNumber groups: ${duplicateGroups}`);
    console.log(`Marks range: ${minMark !== null ? `${minMark}-${maxMark}` : 'N/A'}`);
    console.log(`Total available marks (valid): ${totalMarksAvailable}`);
    console.log(`Can generate 70-mark paper: ${can70 ? 'YES' : 'NO'} ${reason}`);
  }

  await mongoose.disconnect();
}

run().catch(e=>{console.error(e);process.exit(1);});