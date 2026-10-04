import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

await mongoose.connect('mongodb://127.0.0.1:27017/paperflow');
const db = mongoose.connection.db;

const user = await db.collection('users').findOne({email: 'test@test.com'});
console.log('User:', user ? {email: user.email, password: user.password} : 'not found');

const hash = await bcrypt.hash('password123', 10);
await db.collection('users').updateOne(
  {email: 'test@test.com'},
  { $set: { password: hash } }
);
console.log('Password updated');
await mongoose.disconnect();