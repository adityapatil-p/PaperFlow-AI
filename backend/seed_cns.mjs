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
  const mainPaperId = new mongoose.Types.ObjectId('6abb99bd5af195e54a54a193');
  const userId = new mongoose.Types.ObjectId('6abcdd431d5d826641442f80'); // from existing records
  const docs = [];
  for (let i = 1; i <= 10; i++) {
    docs.push({
      questionText: corrected[i.toString()],
      subjectId: 'cryptography-network-security',
      sourcePaperId: mainPaperId,
      sourceInstitution: 'RTMNU',
      sourceExamType: 'Regular',
      sourceSession: 'Winter',
      sourceYear: 2023,
      sourcePage: i <= 5 ? '1' : '2',
      marks: 7,
      unit: '',
      topic: '',
      bloomLevel: 'Unclassified',
      courseOutcome: 'Unmapped',
      questionType: 'Short Answer',
      questionNumber: i.toString(),
      extractionStatus: 'Extracted',
      reviewStatus: 'Pending',
      createdBy: userId,
    });
  }
  await Question.insertMany(docs);
  console.log('Inserted', docs.length, 'questions');
  await mongoose.disconnect();
}
run().catch(e => { console.error(e); process.exit(1); });