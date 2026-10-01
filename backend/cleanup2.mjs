import mongoose from 'mongoose';
import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';

const corrected = {
  '1': 'What is cryptography? Explain Encryption and Decryption with the help of diagram.\n(a) Explain the model of Symmetric encryption',
  '2': 'Distinguish between monoalphabetic and polyalphabetic ciphers.\n(b) Define the following cryptosystem terms:\n(i) Confidentiality\n(ii) Authentication\n(iii) Integrity',
  '3': 'Explain Block Cipher Modes of Operation.\n(b) Explain Key Distribution Scenario in detail.',
  '4': 'Differentiate between Block & Stream ciphers in detail.\n(b) Describe key generation of AES Algorithm.',
  '5': 'In a public key cryptosystem using RSA. Cipher text C = 10 sent to user whose public Key e = 3, n = 35. What is the plaintext? Also write steps of RSA algorithm.\n(b) Explain Diffie-Hellman key exchange algorithm, clearly mention the weaknesses of this.',
  '6': 'Explain Elliptic Curve Cryptography.\n(b) Explain the digital signature mechanism and its digital certificate.',
  '7': 'Explain Kerberos version 4 in detail.\n(b) What is Hash Function? Explain MD5 algorithm.',
  '8': 'Explain Authentication Requirements.\n(b) Explain X.509 digital certificate (directory) format.',
  '9': 'Explain Pretty Good Privacy in detail.',
  '10': 'Firewall.\n(b) Intrusion Detection.'
};

async function run() {
  await mongoose.connect(uri);
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  // Get all CNS questions
  const all = await Question.find({ subjectId: 'cryptography-network-security' }).sort({ createdAt: 1 }).lean();
  console.log('Total found:', all.length);
  // Group by questionNumber
  const groups = {};
  for (const q of all) {
    const key = q.questionNumber;
    if (!groups[key]) groups[key] = [];
    groups[key].push(q);
  }
  const keepIds = [];
  const deleteIds = [];
  for (const [num, arr] of Object.entries(groups)) {
    // keep the first (oldest)
    keepIds.push(arr[0]._id);
    for (let i = 1; i < arr.length; i++) {
      deleteIds.push(arr[i]._id);
    }
    // update the kept one with corrected text
    if (corrected[num]) {
      await Question.findByIdAndUpdate(arr[0]._id, { questionText: corrected[num] });
      console.log('Updated Q' + num);
    }
  }
  if (deleteIds.length) {
    await Question.deleteMany({ _id: { $in: deleteIds } });
    console.log('Deleted duplicates:', deleteIds.length);
  }
  console.log('Kept:', keepIds.length);
  await mongoose.disconnect();
}
run().catch(e => { console.error(e); process.exit(1); });