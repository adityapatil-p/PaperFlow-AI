import mongoose from 'mongoose';
import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';

const questionSchema = new mongoose.Schema({}, { strict: false });
const Question = mongoose.models.Question || mongoose.model('Question', questionSchema);

async function run() {
  await mongoose.connect(uri);
  console.log('Connected');

  const garbageId = '6abf849037888f9348f110b9';
  const del = await Question.deleteOne({ _id: garbageId });
  console.log(`Deleted garbage record: ${del.deletedCount}`);

  // Verification
  const total = await Question.countDocuments({});
  console.log(`Total Question records: ${total}`);

  const cnsCount = await Question.countDocuments({ subjectId: 'cryptography-network-security' });
  console.log(`CNS Question records: ${cnsCount}`);

  const nullSource = await Question.find({ $or: [{ sourcePaperId: null }, { sourcePaperId: { $exists: false } }, { sourcePaperId: '' }] }).lean();
  console.log(`Questions with null/empty sourcePaperId: ${nullSource.length}`);
  for (const q of nullSource) console.log(`  ${q._id} subj=${q.subjectId} qNum=${q.questionNumber}`);

  const emptyNum = await Question.find({ $or: [{ questionNumber: '' }, { questionNumber: { $exists: false } }] }).lean();
  console.log(`Questions with empty questionNumber: ${emptyNum.length}`);
  for (const q of emptyNum) console.log(`  ${q._id} subj=${q.subjectId}`);

  // CNS not belonging to actual Winter 2023 PreviousPaper
  const actualPaperId = '6abb99bd5af195e54a54a193';
  const cnsNotFromPaper = await Question.find({ subjectId: 'cryptography-network-security', sourcePaperId: { $ne: actualPaperId } }).lean();
  console.log(`CNS questions NOT from actual paper: ${cnsNotFromPaper.length}`);
  for (const q of cnsNotFromPaper) console.log(`  ${q._id} sourcePaperId=${q.sourcePaperId} qNum=${q.questionNumber}`);

  // Duplicates
  const dupes = await Question.aggregate([
    { $group: { _id: { subjectId: '$subjectId', questionNumber: '$questionNumber' }, count: { $sum: 1 }, ids: { $push: '$_id' } } },
    { $match: { count: { $gt: 1 } } }
  ]);
  console.log(`Duplicate groups: ${dupes.length}`);
  for (const d of dupes) console.log(`  ${d._id.subjectId} Q${d._id.questionNumber}: ${d.count} (${d.ids.join(', ')})`);

  // Generation simulation
  const cnsValid = await Question.find({ subjectId: 'cryptography-network-security', marks: { $gt: 0 }, questionText: { $ne: '' } }).lean();
  const sorted = [...cnsValid].sort((a,b)=> (Number(b.marks??0)-Number(a.marks??0)));
  let totalMarks=0, chosen=[];
  for (const q of sorted) {
    if (totalMarks + Number(q.marks) > 70 && totalMarks!==70) continue;
    chosen.push(q); totalMarks+=Number(q.marks);
    if (totalMarks>=70) break;
  }
  console.log(`\nGeneration simulation: selected ${chosen.length} questions, total marks ${totalMarks}`);
  const ids = chosen.map(q=>q._id.toString());
  const dupeIds = ids.filter((id,i)=>ids.indexOf(id)!==i);
  console.log(`Duplicate IDs in selection: ${dupeIds.length>0?dupeIds.join(', '):'none'}`);
  const missingProv = chosen.filter(q=>!q.sourcePaperId);
  console.log(`Missing sourcePaperId in selection: ${missingProv.length}`);
  const nonCNS = chosen.filter(q=>q.subjectId!=='cryptography-network-security');
  console.log(`Non-CNS questions in selection: ${nonCNS.length}`);

  await mongoose.disconnect();
}

run().catch(e=>{console.error(e);process.exit(1);});