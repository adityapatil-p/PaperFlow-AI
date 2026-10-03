import mongoose from 'mongoose';
import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';
const qSchema = new mongoose.Schema({}, { strict: false });
const Question = mongoose.model('Question', qSchema);

async function run() {
  await mongoose.connect(uri);
  const cns = await Question.aggregate([
    { $match: { subjectId: 'cryptography-network-security' } },
    { $group: { _id: '$unit', count: { $sum: 1 } } }
  ]);
  const bda = await Question.aggregate([
    { $match: { subjectId: 'big-data-analytics' } },
    { $group: { _id: '$unit', count: { $sum: 1 } } }
  ]);
  console.log('CNS per unit:', cns);
  console.log('BDA per unit:', bda);
  await mongoose.disconnect();
}
run().catch(e => console.error(e));