import mongoose from 'mongoose';
import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';

const questionSchema = new mongoose.Schema({}, { strict: false });
const Question = mongoose.models.Question || mongoose.model('Question', questionSchema);

async function run() {
  await mongoose.connect(uri);
  console.log('Connected');

  // 1. CNS Questions
  const cns = await Question.find({ subjectId: 'cryptography-network-security' }).sort({ questionNumber: 1 }).lean();
  console.log(`\n=== CNS Questions (${cns.length}) ===`);
  for (const q of cns) {
    console.log(`Q${q.questionNumber} | marks: ${q.marks} | sourcePaperId: ${q.sourcePaperId} | text: ${q.questionText.substring(0,100)}...`);
  }

  // 2. All subjects summary
  const subjects = await Question.aggregate([
    { $group: { _id: '$subjectId', count: { $sum: 1 }, marks: { $push: '$marks' }, texts: { $push: '$questionText' } } },
    { $sort: { _id: 1 } }
  ]);
  console.log('\n=== All Subjects ===');
  for (const s of subjects) {
    const validMarks = s.marks.filter(m => m !== null && m !== undefined);
    console.log(`${s._id}: ${s.count} questions, ${validMarks.length} with marks`);
  }

  // 3. Check for duplicates (same questionNumber within subject)
  const dupes = await Question.aggregate([
    { $group: { _id: { subjectId: '$subjectId', questionNumber: '$questionNumber' }, count: { $sum: 1 }, ids: { $push: '$_id' } } },
    { $match: { count: { $gt: 1 } } }
  ]);
  console.log('\n=== Duplicates ===');
  if (dupes.length === 0) console.log('None');
  else console.log(dupes);

  // 4. Missing sourcePaperId
  const missingSource = await Question.countDocuments({ $or: [{ sourcePaperId: null }, { sourcePaperId: { $exists: false } }, { sourcePaperId: '' }] });
  console.log(`\nMissing sourcePaperId: ${missingSource}`);

  // 5. Null marks
  const nullMarks = await Question.countDocuments({ $or: [{ marks: null }, { marks: { $exists: false } }] });
  console.log(`Null marks: ${nullMarks}`);

  // 6. Verify generate paper logic for CNS
  const cnsValid = cns.filter(q => Number(q.marks ?? 0) > 0 && q.questionText?.trim());
  console.log(`\nCNS valid for generation: ${cnsValid.length}`);
  const totalMarks = cnsValid.reduce((sum, q) => sum + Number(q.marks ?? 0), 0);
  console.log(`Total available marks: ${totalMarks}`);

  // Simulate selection
  const sorted = [...cnsValid].sort((a, b) => (Number(b.marks ?? 0) - Number(a.marks ?? 0)));
  const chosen = [];
  let total = 0;
  const target = 70;
  for (const question of sorted) {
    const marks = Number(question.marks ?? 0);
    if (total + marks > target && total !== target) continue;
    chosen.push(question);
    total += marks;
    if (total >= target) break;
  }
  console.log(`Selected: ${chosen.length} questions, total marks: ${total}`);
  const ids = chosen.map(q => q._id.toString());
  const dupesSelected = ids.filter((id, i) => ids.indexOf(id) !== i);
  console.log(`Duplicate IDs in selection: ${dupesSelected.length > 0 ? dupesSelected.join(', ') : 'none'}`);
  const sourcePapers = [...new Set(chosen.map(q => q.sourcePaperId?.toString()))];
  console.log(`Source paper IDs: ${sourcePapers.join(', ')}`);
  const subjectIds = [...new Set(chosen.map(q => q.subjectId))];
  console.log(`Subject IDs: ${subjectIds.join(', ')}`);

  await mongoose.disconnect();
}

run().catch(e => { console.error(e); process.exit(1); });