import mongoose from 'mongoose';

await mongoose.connect('mongodb://127.0.0.1:27017/paperflow');
const db = mongoose.connection.db;

const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@test.com', password: 'password123' })
});
const data = await response.json();

if (data.data?.token) {
  const token = data.data.token;
  
  // Test BDA generation
  console.log('=== TESTING BDA GENERATION ===');
  const responseBDA = await fetch('http://localhost:5000/api/questions/shared?subjectId=big-data-analytics&limit=100', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const dataBDA = await responseBDA.json();
  
  const questionsBDA = dataBDA.data.questions.map((q) => ({
    id: q._id,
    text: q.questionText,
    modelAnswer: '',
    subject: q.subjectId,
    subjectId: q.subjectId,
    unit: q.unit || '',
    bloomLevel: q.bloomLevel && q.bloomLevel !== 'Unclassified' ? q.bloomLevel.toLowerCase() : 'understand',
    difficulty: 'medium',
    marks: Number(q.marks ?? 0),
    type: q.questionType ? q.questionType.toLowerCase().replace(/\s+/g, '-') : 'short-answer',
    status: q.reviewStatus === 'Approved' || q.reviewStatus === 'Reviewed' ? 'ready' : 'draft',
    verificationStatus: q.reviewStatus === 'Approved' || q.reviewStatus === 'Reviewed' ? 'verified' : 'pending',
    co: q.courseOutcome || 'Unmapped',
    keywords: [],
    source: q.sourceInstitution || 'Source paper',
    sourcePaperId: q.sourcePaperId,
    sourceInstitution: q.sourceInstitution,
    sourceExamType: q.sourceExamType,
    sourceSession: q.sourceSession,
    sourceYear: q.sourceYear,
    topic: q.topic,
    extractionStatus: q.extractionStatus === 'Verified' ? 'verified' : 'pending',
    sourcePage: q.sourcePage ? Number(q.sourcePage) : undefined,
    questionNumber: q.questionNumber,
    createdAt: q.createdAt || new Date().toISOString(),
    updatedAt: q.updatedAt || new Date().toISOString(),
    usageCount: 0,
    teacherNotes: '',
    usageHistory: [],
    recentEdits: [],
  }));
  
  console.log('BDA questions fetched:', questionsBDA.length);
  
  // Simulate generatePaper logic
  const subjectId = 'big-data-analytics';
  const targetMarks = 70;
  const set = 'A';
  
  const expectedUnits = ['UNIT 1', 'UNIT 2', 'UNIT 3', 'UNIT 4', 'UNIT 5'];
  const byUnit = {};
  for (const q of questionsBDA) {
    const unit = q.unit || '';
    if (!unit) continue;
    if (expectedUnits.length > 0 && !expectedUnits.includes(unit)) continue;
    if (!byUnit[unit]) byUnit[unit] = [];
    byUnit[unit].push(q);
  }
  
  const units = expectedUnits.filter(u => byUnit[u] && byUnit[u].length > 0);
  console.log('Units found:', units);
  
  const questionsPerUnit = 2;
  const totalQuestions = units.length * questionsPerUnit;
  const slotMarks = Math.floor(targetMarks / totalQuestions);
  console.log('Slot marks:', slotMarks, 'Total questions:', totalQuestions);
  
  const setOffset = 0;
  let totalMarks = 0;
  for (const unit of units) {
    const unitQuestions = byUnit[unit];
    const needed = questionsPerUnit;
    const start = setOffset;
    const selected = unitQuestions.slice(start, start + needed);
    console.log(`${unit}: ${selected.length} questions selected`);
    selected.forEach((q, i) => console.log(`  ${i+1}. ${q.text?.substring(0,60)}...`));
    totalMarks += selected.length * slotMarks;
  }
  console.log('Total marks:', totalMarks);
  
  // Test CNS generation
  console.log('\n=== TESTING CNS GENERATION ===');
  const responseCNS = await fetch('http://localhost:5000/api/questions/shared?subjectId=cryptography-network-security&limit=100', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const dataCNS = await responseCNS.json();
  
  const questionsCNS = dataCNS.data.questions.map((q) => ({
    id: q._id,
    text: q.questionText,
    modelAnswer: '',
    subject: q.subjectId,
    subjectId: q.subjectId,
    unit: q.unit || '',
    bloomLevel: q.bloomLevel && q.bloomLevel !== 'Unclassified' ? q.bloomLevel.toLowerCase() : 'understand',
    difficulty: 'medium',
    marks: Number(q.marks ?? 0),
    type: q.questionType ? q.questionType.toLowerCase().replace(/\s+/g, '-') : 'short-answer',
    status: q.reviewStatus === 'Approved' || q.reviewStatus === 'Reviewed' ? 'ready' : 'draft',
    verificationStatus: q.reviewStatus === 'Approved' || q.reviewStatus === 'Reviewed' ? 'verified' : 'pending',
    co: q.courseOutcome || 'Unmapped',
    keywords: [],
    source: q.sourceInstitution || 'Source paper',
    sourcePaperId: q.sourcePaperId,
    sourceInstitution: q.sourceInstitution,
    sourceExamType: q.sourceExamType,
    sourceSession: q.sourceSession,
    sourceYear: q.sourceYear,
    topic: q.topic,
    extractionStatus: q.extractionStatus === 'Verified' ? 'verified' : 'pending',
    sourcePage: q.sourcePage ? Number(q.sourcePage) : undefined,
    questionNumber: q.questionNumber,
    createdAt: q.createdAt || new Date().toISOString(),
    updatedAt: q.updatedAt || new Date().toISOString(),
    usageCount: 0,
    teacherNotes: '',
    usageHistory: [],
    recentEdits: [],
  }));
  
  console.log('CNS questions fetched:', questionsCNS.length);
  
  const expectedUnitsCNS = ['UNIT-I', 'UNIT-II', 'UNIT-III', 'UNIT-IV', 'UNIT-V'];
  const byUnitCNS = {};
  for (const q of questionsCNS) {
    const unit = q.unit || '';
    if (!unit) continue;
    if (expectedUnitsCNS.length > 0 && !expectedUnitsCNS.includes(unit)) continue;
    if (!byUnitCNS[unit]) byUnitCNS[unit] = [];
    byUnitCNS[unit].push(q);
  }
  
  const unitsCNS = expectedUnitsCNS.filter(u => byUnitCNS[u] && byUnitCNS[u].length > 0);
  console.log('Units found:', unitsCNS);
  
  const totalQuestionsCNS = unitsCNS.length * questionsPerUnit;
  const slotMarksCNS = Math.floor(targetMarks / totalQuestionsCNS);
  console.log('Slot marks:', slotMarksCNS, 'Total questions:', totalQuestionsCNS);
  
  let totalMarksCNS = 0;
  for (const unit of unitsCNS) {
    const unitQuestions = byUnitCNS[unit];
    const needed = questionsPerUnit;
    const start = setOffset;
    const selected = unitQuestions.slice(start, start + needed);
    console.log(`${unit}: ${selected.length} questions selected`);
    selected.forEach((q, i) => console.log(`  ${i+1}. ${q.text?.substring(0,60)}...`));
    totalMarksCNS += selected.length * slotMarksCNS;
  }
  console.log('Total marks:', totalMarksCNS);
}

await mongoose.disconnect();