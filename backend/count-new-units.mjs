import mongoose from 'mongoose';
import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';
const qSchema = new mongoose.Schema({}, { strict: false });
const Question = mongoose.model('Question', qSchema);

const cnsPaperId = '6ac0d96719b6a5c7fe1aa256';
const bdaPaperId = '6ac0d96719b6a5c7fe1aa257';

async function run() {
  await mongoose.connect(uri);
  const cns = await Question.aggregate([
    { $match: { sourcePaperId: new mongoose.Types.ObjectId(cnsPaperId) } },
    { $group: { _id: '$unit', count: { $sum: 1 } } }
  ]);
  const bda = await Question.aggregate([
    { $match: { sourcePaperId: new mongoose.Types.ObjectId(bdaPaperId) } },
    { $group: { _id: '$unit', count: { $sum: 1 } } }
  ]);
  console.log('CNS new per unit:', cns);
  console.log('BDA new per unit:', bda);
  await mongoose.disconnect();
}
run().catch(e => console.error(e));