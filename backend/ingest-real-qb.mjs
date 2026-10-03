import mongoose from 'mongoose';
import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paperflow';

const questionSchema = new mongoose.Schema({}, { strict: false });
const previousPaperSchema = new mongoose.Schema({}, { strict: false });
const userSchema = new mongoose.Schema({}, { strict: false });

const Question = mongoose.model('Question', questionSchema);
const PreviousPaper = mongoose.model('PreviousPaper', previousPaperSchema);
const User = mongoose.model('User', userSchema);

function normalizeText(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
}

async function run() {
  await mongoose.connect(uri);
  console.log('Connected');

  const user = await User.findOne({});
  if (!user) {
    console.error('No user found');
    process.exit(1);
  }
  const userId = user._id;
  console.log('Using user:', userId);

  // ---------- CNS ----------
  const cnsPaper = await PreviousPaper.findOneAndUpdate(
    { courseCode: 'BTECHCSE701T', sourceName: 'Unit Wise_Que. Bank_CNS.pdf' },
    {
      title: 'Unit Wise Question Bank - Cryptography & Network Security',
      subjectId: 'cryptography-network-security',
      courseCode: 'BTECHCSE701T',
      examType: '',
      session: 'Odd Semester',
      year: 2026,
      sourceName: 'Unit Wise_Que. Bank_CNS.pdf',
      sourceUrl: '',
      verified: true,
      institution: 'Nagpur Institute of Technology',
      institutionType: 'Institute',
      university: 'RTM Nagpur University',
      branchFull: 'B.Tech Computer Science and Engineering',
      scheme: 'CBCS',
      totalMarks: 0,
      verificationNote: 'Uploaded from Unit Wise_Que. Bank_CNS.pdf (2026-27 Odd Semester)',
      academicSession: '2026-27 Odd Semester',
      createdBy: userId,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log('CNS PreviousPaper:', cnsPaper._id);

  const cnsQuestions = [
    // UNIT-I
    { unit: 'UNIT-I', number: '1', text: 'What do you mean by network security? Explain the model of network security in detail with the help of a diagram.' },
    { unit: 'UNIT-I', number: '2', text: 'Explain the model of Symmetric encryption.' },
    { unit: 'UNIT-I', number: '3', text: 'What is cryptography? Explain Encryption and Decryption with the help of a diagram.' },
    { unit: 'UNIT-I', number: '4', text: 'Explain how "NETWORK SECURITY" with key 2 can be encrypted using Caesar cipher.' },
    { unit: 'UNIT-I', number: '5', text: 'Explain addition and multiplication ciphers with examples.' },
    { unit: 'UNIT-I', number: '6', text: 'Explain polyalphabetic cipher with a suitable example.' },
    { unit: 'UNIT-I', number: '7', text: 'Encrypt the message "Attack is tonight" with the key "generalization" using Playfair cipher.' },
    { unit: 'UNIT-I', number: '8', text: 'Encrypt the message "Money helps to build infrastructure" using Hill Cipher with key matrix [9 4; 5 7]. Show your calculations and results in detail.' },
    { unit: 'UNIT-I', number: '9', text: 'Discuss different transposition techniques with the help of suitable examples.' },
    { unit: 'UNIT-I', number: '10', text: 'Define the following cryptosystem terms:\n(a) Confidentiality\n(b) Authentication\n(c) Integrity' },
    { unit: 'UNIT-I', number: '11', text: 'What are different types of attacks? Explain all categories, subtypes, and examples of attacks in detail.' },
    { unit: 'UNIT-I', number: '12', text: 'Explain the Euclidean and Extended Euclidean algorithms with examples.' },
    { unit: 'UNIT-I', number: '13', text: 'Explain monoalphabetic cipher in detail and generate Ciphertext for text "HAVE A GOOD DAY".' },

    // UNIT-II
    { unit: 'UNIT-II', number: '1', text: 'Differentiate between Block Ciphers and Stream Ciphers in detail.' },
    { unit: 'UNIT-II', number: '2', text: 'Explain Block Cipher and its key components.' },
    { unit: 'UNIT-II', number: '3', text: 'Explain Block Cipher Modes of Operation in detail.' },
    { unit: 'UNIT-II', number: '4', text: 'Explain and elaborate on DES, Double DES, and Triple DES in detail with neat diagrams.' },
    { unit: 'UNIT-II', number: '5', text: 'Differentiate between DES and AES algorithms.' },
    { unit: 'UNIT-II', number: '6', text: 'Describe the process of key generation in the AES algorithm.' },
    { unit: 'UNIT-II', number: '7', text: 'Explain the Blowfish algorithm in detail with a suitable diagram.' },
    { unit: 'UNIT-II', number: '8', text: 'Explain the RC4 stream cipher algorithm in detail.' },
    { unit: 'UNIT-II', number: '9', text: 'Explain the Key Distribution Scenario in detail.' },
    { unit: 'UNIT-II', number: '10', text: 'Explain the applications of Block Cipher and Stream Cipher.' },

    // UNIT-III
    { unit: 'UNIT-III', number: '1', text: "Explain Euler's totient functions with a suitable example." },
    { unit: 'UNIT-III', number: '2', text: "Explain Euler's theorem with a suitable example." },
    { unit: 'UNIT-III', number: '3', text: "Explain Fermat's little theorem in detail." },
    { unit: 'UNIT-III', number: '4', text: 'Discuss the Chinese Remainder Theorem, its advantages, and explain it with a suitable example.' },
    { unit: 'UNIT-III', number: '5', text: 'Explain RSA with the algorithm steps for key generation, encryption, decryption, and a suitable example.' },
    { unit: 'UNIT-III', number: '6', text: 'Perform encryption using RSA Algorithm for given data P = 17, q = 17, plaintext 10. Also write steps of the algorithm.' },
    { unit: 'UNIT-III', number: '7', text: 'In a public key cryptosystem using RSA, cipher text C = 10 is sent to a user whose public key is e = 5, n = 35. What is the plaintext? Also write steps of RSA.' },
    { unit: 'UNIT-III', number: '8', text: 'Write RSA Algorithm. Perform encryption and decryption using RSA for the following values: P = 5, q = 11, c = 3, and M = 9.' },
    { unit: 'UNIT-III', number: '9', text: 'Describe the Diffie-Hellman key exchange algorithm with a suitable example. Clearly mention the weaknesses of this algorithm.' },
    { unit: 'UNIT-III', number: '10', text: 'Generate key K_1 and K_2 for Alice and Bob using Diffie-Hellman key exchange algorithm given n = 11, g = 7, x = 3, and y = 6.' },
    { unit: 'UNIT-III', number: '11', text: 'What is ECC? Explain Elliptic Curve Cryptography in detail.' },
    { unit: 'UNIT-III', number: '12', text: 'Explain digital signatures in detail, including digital signature requirements, direct digital signatures, and Digital Signature Standard (DSS) authentication with a suitable example.' },

    // UNIT-IV
    { unit: 'UNIT-IV', number: '1', text: 'What is the need for message integrity and authentication? Explain authentication requirements and attacks identified during network communication.' },
    { unit: 'UNIT-IV', number: '2', text: 'What is MAC? Why is it needed? Define MACs, explain their types, and elaborate on their requirements in detail.' },
    { unit: 'UNIT-IV', number: '3', text: 'Explain Hash Message Authentication Code (HMAC) in brief.' },
    { unit: 'UNIT-IV', number: '4', text: 'What is a Hash function? Explain the requirements of a good hash function in detail and discuss how such requirements can be achieved.' },
    { unit: 'UNIT-IV', number: '5', text: 'What do you mean by a message digest? Explain the MD5 algorithm in detail with a suitable diagram.' },
    { unit: 'UNIT-IV', number: '6', text: 'Explain Secure Hash Algorithm (SHA) with a suitable example.' },
    { unit: 'UNIT-IV', number: '7', text: 'Explain Kerberos authentication protocol (Version 4) in detail, including its main components, working, and limitations with a suitable diagram.' },
    { unit: 'UNIT-IV', number: '8', text: 'Explain in detail the X.509 digital certificate format and directory authentication service.' },
    { unit: 'UNIT-IV', number: '9', text: 'Explain various attacks during message authentication.' },
    { unit: 'UNIT-IV', number: '10', text: 'Define secret key authentication.' },

    // UNIT-V
    { unit: 'UNIT-V', number: '1', text: 'What is PGP? Explain PGP operation and message generation in detail with a suitable example.' },
    { unit: 'UNIT-V', number: '2', text: 'Explain Secure Sockets Layer (SSL) in detail. Draw the SSL protocol stack and explain the Handshake protocol in brief.' },
    { unit: 'UNIT-V', number: '3', text: 'Explain IPSec Encapsulating Security Payload (ESP) and Authentication Header (AH) in detail with a suitable diagram.' },
    { unit: 'UNIT-V', number: '4', text: 'Explain in detail the concept, working, and applications of Virtual Private Networks (VPN) in networking.' },
    { unit: 'UNIT-V', number: '5', text: 'Write short notes on Web Security.' },
    { unit: 'UNIT-V', number: '6', text: 'What is a firewall? Explain and elaborate on the different types of firewalls in detail.' },
    { unit: 'UNIT-V', number: '7', text: 'Explain Intrusion Detection Systems (IDS), Intrusion Prevention Systems (IPS), and "Trusted Systems" in detail. Discuss various types of viruses.' },
    { unit: 'UNIT-V', number: '8', text: 'Discuss SQL injection attacks and their various types in detail.' },
    { unit: 'UNIT-V', number: '9', text: 'Explain PGP email compatibility.' },
    { unit: 'UNIT-V', number: '10', text: 'What is SSL Change Cipher Spec Protocol?' },
  ];

  // ---------- BDA ----------
  const bdaPaper = await PreviousPaper.findOneAndUpdate(
    { courseCode: 'BTECHCSE703T', sourceName: 'BDA_QuestionBank.pdf' },
    {
      title: 'Question Bank - Big Data Analytics',
      subjectId: 'big-data-analytics',
      courseCode: 'BTECHCSE703T',
      examType: '',
      session: 'Odd Semester',
      year: 2026,
      sourceName: 'BDA_QuestionBank.pdf',
      sourceUrl: '',
      verified: true,
      institution: 'Nagpur Institute of Technology',
      institutionType: 'Institute',
      university: 'RTM Nagpur University',
      branchFull: 'B.Tech Computer Science and Engineering',
      scheme: 'CBCS',
      totalMarks: 0,
      verificationNote: 'Uploaded from BDA_QuestionBank.pdf (2026-27 Odd Semester)',
      academicSession: '2026-27 Odd Semester',
      createdBy: userId,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log('BDA PreviousPaper:', bdaPaper._id);

  const bdaQuestions = [
    // UNIT 1 — CO1
    { unit: 'UNIT 1', co: 'CO1', number: '1', text: 'Write short notes on: (i) Unstructured data (ii) Semi-structured data (iii) Structured data (iv) Sources of data.' },
    { unit: 'UNIT 1', co: 'CO1', number: '2', text: 'What are the characteristics of Big Data? Also explain the need of Big Data.' },
    { unit: 'UNIT 1', co: 'CO1', number: '3', text: 'Define Big Data.' },
    { unit: 'UNIT 1', co: 'CO1', number: '4', text: 'Compare and contrast Data Environment and Big Data Environment.' },
    { unit: 'UNIT 1', co: 'CO1', number: '5', text: 'What is Big Data, and how does it differ from traditional data?' },
    { unit: 'UNIT 1', co: 'CO1', number: '6', text: 'Explain the challenges of handling unstructured data in Big Data Analytics.' },
    { unit: 'UNIT 1', co: 'CO1', number: '7', text: 'List and explain the main characteristics of Big Data.' },
    { unit: 'UNIT 1', co: 'CO1', number: '8', text: 'Explain how image recognition and computer vision technologies work in processing unstructured image data.' },
    { unit: 'UNIT 1', co: 'CO1', number: '9', text: 'Explain types of digital data.' },
    { unit: 'UNIT 1', co: 'CO1', number: '10', text: 'What are the challenges related to big data? Explain.' },
    { unit: 'UNIT 1', co: 'CO1', number: '11', text: 'With a neat & labelled diagram, explain the Big Data Analysis life cycle.' },
    { unit: 'UNIT 1', co: 'CO1', number: '12', text: 'What are the different sources of Big Data?' },

    // UNIT 2 — CO2
    { unit: 'UNIT 2', co: 'CO2', number: '1', text: 'Explain in detail Big Data Analytics Tools.' },
    { unit: 'UNIT 2', co: 'CO2', number: '2', text: 'What do you mean by Analytical operations?' },
    { unit: 'UNIT 2', co: 'CO2', number: '3', text: 'What do you mean by Association Rule?' },
    { unit: 'UNIT 2', co: 'CO2', number: '4', text: 'Explain any two classification techniques.' },
    { unit: 'UNIT 2', co: 'CO2', number: '5', text: 'Why do organizations need Big Data Analytics to gain a competitive edge?' },
    { unit: 'UNIT 2', co: 'CO2', number: '6', text: 'How do privacy and compliance issues pose challenges to Big Data Analytics?' },
    { unit: 'UNIT 2', co: 'CO2', number: '7', text: 'Explain the concept of clustering in data analysis. What are its applications?' },
    { unit: 'UNIT 2', co: 'CO2', number: '8', text: 'Provide an example of a real-world application of classification in analytics.' },
    { unit: 'UNIT 2', co: 'CO2', number: '9', text: 'Explain characteristics and the need of Big Data Analytics.' },
    { unit: 'UNIT 2', co: 'CO2', number: '10', text: 'Explain in detail classification of Analytics.' },
    { unit: 'UNIT 2', co: 'CO2', number: '11', text: 'What is Business Intelligence? Explain in detail.' },
    { unit: 'UNIT 2', co: 'CO2', number: '12', text: 'Explain different Analytical operations.' },

    // UNIT 3 — CO3
    { unit: 'UNIT 3', co: 'CO3', number: '1', text: 'Write short notes on: (i) HIVE (ii) PIG (iii) SQOOP (iv) OOZIE (v) FLUME (vi) Zookeeper (vii) MAHOUT.' },
    { unit: 'UNIT 3', co: 'CO3', number: '2', text: 'Explain key aspects and components of Hadoop 3.0.' },
    { unit: 'UNIT 3', co: 'CO3', number: '3', text: 'Explain features of Hadoop.' },
    { unit: 'UNIT 3', co: 'CO3', number: '4', text: 'How does Hadoop 3.0 handle resource allocation and management in a multi-tenant environment?' },
    { unit: 'UNIT 3', co: 'CO3', number: '5', text: 'Discuss the role and significance of Yet Another Resource Negotiator (YARN) in Hadoop 3.0.' },
    { unit: 'UNIT 3', co: 'CO3', number: '6', text: 'How does Apache Oozie help in orchestrating and managing Hadoop workflows?' },
    { unit: 'UNIT 3', co: 'CO3', number: '7', text: 'Discuss the role of Apache Storm in real-time stream processing within Hadoop ecosystems.' },
    { unit: 'UNIT 3', co: 'CO3', number: '8', text: 'Explain key advantages and versions of Hadoop.' },
    { unit: 'UNIT 3', co: 'CO3', number: '9', text: 'What are essentials of the Hadoop ecosystem?' },
    { unit: 'UNIT 3', co: 'CO3', number: '10', text: 'Explain with a suitable diagram, architecture of Hadoop 3.0.' },

    // UNIT 4 — CO4
    { unit: 'UNIT 4', co: 'CO4', number: '1', text: 'Describe Hadoop MapReduce fundamentals.' },
    { unit: 'UNIT 4', co: 'CO4', number: '2', text: 'Enlist and explain various components of YARN (Yet Another Resource Negotiator).' },
    { unit: 'UNIT 4', co: 'CO4', number: '3', text: 'Enlist and explain various Big Data serialization formats.' },
    { unit: 'UNIT 4', co: 'CO4', number: '3b', text: 'How do JobTracker and TaskTracker differ from each other?' },
    { unit: 'UNIT 4', co: 'CO4', number: '4', text: 'Describe the primary phases of data processing in a MapReduce job.' },
    { unit: 'UNIT 4', co: 'CO4', number: '5', text: 'How does the Resource Manager allocate resources and manage jobs in the YARN cluster?' },
    { unit: 'UNIT 4', co: 'CO4', number: '6', text: 'What is YARN (Yet Another Resource Negotiator), and why was it introduced in Hadoop 2.0.' },
    { unit: 'UNIT 4', co: 'CO4', number: '7', text: 'What are the key advantages of using MapReduce for processing large datasets?' },
    { unit: 'UNIT 4', co: 'CO4', number: '8', text: 'Explain the YARN framework with a suitable diagram.' },
    { unit: 'UNIT 4', co: 'CO4', number: '9', text: 'How to process data with MapReduce?' },
    { unit: 'UNIT 4', co: 'CO4', number: '10', text: 'Write short notes related to: (i) Resource Manager (ii) Node Manager.' },

    // UNIT 5 — CO5 (note one question marked CO2 in source)
    { unit: 'UNIT 5', co: 'CO5', number: '1', text: 'Explain Object Data Store Hive.' },
    { unit: 'UNIT 5', co: 'CO5', number: '2', text: 'Give significance of schema-less models.' },
    { unit: 'UNIT 5', co: 'CO5', number: '3', text: 'Explain the concept of tabular stores in NoSQL databases.' },
    { unit: 'UNIT 5', co: 'CO5', number: '4', text: 'Write short notes on: (i) NoSQL databases (ii) Document stores (iii) Tabular stores (iv) Key value store (v) Sharding.' },
    { unit: 'UNIT 5', co: 'CO5', number: '5', text: 'Explain the role of JSON and BSON in document-oriented databases.' },
    { unit: 'UNIT 5', co: 'CO5', number: '6', text: 'Explain the concept of schema-less models in NoSQL databases.' },
    { unit: 'UNIT 5', co: 'CO5', number: '7', text: 'How does Hive sharding enhance data availability and performance in distributed systems?' },
    { unit: 'UNIT 5', co: 'CO5', number: '8', text: 'What are the benefits of using a schemaless database?' },
    { unit: 'UNIT 5', co: 'CO5', number: '9', text: 'How to handle offline data storage with Flutter Hive?' },
    { unit: 'UNIT 5', co: 'CO2', number: '10', text: 'Explain in detail NoSQL data architecture. (Source marks this question as CO2; preserve the source exactly, do not change it to CO5.)' },
  ];

  async function insertQuestions(paper, questions, subjectId) {
    // fetch existing normalized texts for this paper+subject
    const existing = await Question.find({ subjectId, sourcePaperId: paper._id }).lean();
    const existingSet = new Set(existing.map(q => normalizeText(q.questionText)));
    let inserted = 0;
    let skipped = 0;
    for (const q of questions) {
      const norm = normalizeText(q.text);
      if (existingSet.has(norm)) {
        console.log(`Skip duplicate: ${q.number} in ${q.unit}`);
        skipped++;
        continue;
      }
      const doc = {
        questionText: q.text,
        subjectId,
        sourcePaperId: paper._id,
        sourceInstitution: 'Nagpur Institute of Technology',
        sourceExamType: '',
        sourceSession: 'Odd Semester',
        sourceYear: 2026,
        sourcePage: '',
        marks: null,
        unit: q.unit,
        topic: '',
        bloomLevel: 'Unclassified',
        courseOutcome: q.co || 'Unmapped',
        questionType: 'Short Answer',
        questionNumber: q.number,
        extractionStatus: 'Extracted',
        reviewStatus: 'Pending',
        createdBy: userId,
      };
      await Question.create(doc);
      inserted++;
    }
    console.log(`${subjectId}: inserted ${inserted}, skipped ${skipped}`);
    return { inserted, skipped };
  }

  await insertQuestions(cnsPaper, cnsQuestions, 'cryptography-network-security');
  await insertQuestions(bdaPaper, bdaQuestions, 'big-data-analytics');

  await mongoose.disconnect();
  console.log('Done');
}

run().catch(e => { console.error(e); process.exit(1); });