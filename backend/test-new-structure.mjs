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
  console.log('=== TESTING BDA GENERATION (new structure) ===');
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
  
  // Simulate new buildUnitBlueprint logic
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
  
  const alternativesPerUnit = 2;
  const partsPerAlternative = 2;
  const questionsPerUnit = alternativesPerUnit * partsPerAlternative; // 4
  const marksPerUnit = Math.floor(targetMarks / units.length); // 14
  const partMarks = Math.floor(marksPerUnit / partsPerAlternative); // 7
  
  console.log('marksPerUnit:', marksPerUnit, 'partMarks:', partMarks);
  
  const setOffset = 0;
  let totalMarks = 0;
  for (let idx = 0; idx < units.length; idx++) {
    const unit = units[idx];
    const unitQuestions = byUnit[unit];
    const needed = questionsPerUnit;
    const start = setOffset;
    const selected = unitQuestions.slice(start, start + needed);
    console.log(`\n${unit}: ${selected.length} questions selected`);
    selected.forEach((q, i) => console.log(`  ${i+1}. ${q.text?.substring(0,60)}...`));
    
    // Build two alternatives
    for (let alt = 0; alt < alternativesPerUnit; alt++) {
      const partQuestions = selected.slice(alt * partsPerAlternative, (alt + 1) * partsPerAlternative);
      console.log(`  Alternative Q${idx*alternativesPerUnit+alt+1}:`);
      partQuestions.forEach((q, si) => {
        console.log(`    ${String.fromCharCode(97+si)}) ${q.text?.substring(0,60)}... (${partMarks} marks)`);
        totalMarks += partMarks;
      });
    }
  }
  console.log('\nTotal marks (one alternative per unit):', units.length * marksPerUnit);
  
  // Test CNS
  console.log('\n=== TESTING CNS GENERATION (new structure) ===');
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
  
  let totalMarksCNS = 0;
  for (let idx = 0; idx < unitsCNS.length; idx++) {
    const unit = unitsCNS[idx];
    const unitQuestions = byUnitCNS[unit];
    const needed = questionsPerUnit;
    const start = setOffset;
    const selected = unitQuestions.slice(start, start + needed);
    console.log(`\n${unit}: ${selected.length} questions selected`);
    selected.forEach((q, i) => console.log(`  ${i+1}. ${q.text?.substring(0,60)}...`));
    
    for (let alt = 0; alt < alternativesPerUnit; alt++) {
      const partQuestions = selected.slice(alt * partsPerAlternative, (alt + 1) * partsPerAlternative);
      console.log(`  Alternative Q${idx*alternativesPerUnit+alt+1}:`);
      partQuestions.forEach((q, si) => {
        console.log(`    ${String.fromCharCode(97+si)}) ${q.text?.substring(0,60)}... (${partMarks} marks)`);
        totalMarksCNS += partMarks;
      });
    }
  }
  console.log('\nTotal marks (one alternative per unit):', unitsCNS.length * marksPerUnit);
}

await mongoose.disconnect();