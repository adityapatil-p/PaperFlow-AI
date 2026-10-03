import mongoose from 'mongoose';
import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';

const questionSchema = new mongoose.Schema({}, { strict: false });
const Question = mongoose.model('Question', questionSchema);

async function run() {
  await mongoose.connect(uri);
  console.log('Connected');

  const cnsQuestions = await Question.find({ subjectId: 'cryptography-network-security' }).sort({ createdAt: 1 }).lean();
  console.log(`Total CNS questions: ${cnsQuestions.length}`);

  // Group by questionNumber
  const groups = {};
  for (const q of cnsQuestions) {
    const num = q.questionNumber;
    if (!groups[num]) groups[num] = [];
    groups[num].push(q);
  }

  const toDelete = [];
  for (const [num, arr] of Object.entries(groups)) {
    if (arr.length > 1) {
      console.log(`\nQuestion ${num} has ${arr.length} duplicates:`);
      for (const q of arr) {
        console.log(`  ID: ${q._id}, createdAt: ${q.createdAt}, marks: ${q.marks}, text preview: ${q.questionText.substring(0,80)}...`);
      }
      // Keep the newest (last in sorted by createdAt ascending? Actually we sorted ascending, so last is newest)
      // But seed_cns were inserted earlier (older). New ingestion inserted later (newer).
      // So keep the one with latest createdAt.
      const sorted = arr.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
      const keep = sorted[0];
      const del = sorted.slice(1);
      console.log(`  Keeping: ${keep._id} (createdAt ${keep.createdAt})`);
      for (const d of del) {
        console.log(`  Deleting: ${d._id} (createdAt ${d.createdAt})`);
        toDelete.push(d._id);
      }
    }
  }

  if (toDelete.length > 0) {
    const res = await Question.deleteMany({ _id: { $in: toDelete } });
    console.log(`\nDeleted ${res.deletedCount} duplicate CNS questions.`);
  } else {
    console.log('\nNo duplicates to delete.');
  }

  // Final count
  const final = await Question.countDocuments({ subjectId: 'cryptography-network-security' });
  console.log(`Final CNS question count: ${final}`);

  await mongoose.disconnect();
}

run().catch(e => { console.error(e); process.exit(1); });