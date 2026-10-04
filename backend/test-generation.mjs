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
  
  // Fetch CNS questions
  const response2 = await fetch('http://localhost:5000/api/questions/shared?subjectId=cryptography-network-security&limit=100', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const data2 = await response2.json();
  
  // Map API questions to Question type (similar to frontend)
  const questions = data2.data.questions.map((q) => ({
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
  
  console.log('Total CNS questions fetched:', questions.length);
  
  // Test the buildUnitBlueprint logic
  const subjectId = 'cryptography-network-security';
  const targetMarks = 70;
  const set = 'A';
  
  const expectedUnits = ['UNIT-I', 'UNIT-II', 'UNIT-III', 'UNIT-IV', 'UNIT-V'];
  const byUnit = {};
  for (const q of questions) {
    const unit = q.unit || '';
    if (!unit) continue;
    if (expectedUnits.length > 0 && !expectedUnits.includes(unit)) continue;
    if (!byUnit[unit]) byUnit[unit] = [];
    byUnit[unit].push(q);
  }
  
  const units = expectedUnits.filter(u => byUnit[u] && byUnit[u].length > 0);
  console.log('Units found:', units);
  console.log('Unit counts:', Object.fromEntries(Object.entries(byUnit).map(([k,v]) => [k, v.length])));
  
  const questionsPerUnit = 2;
  const totalQuestions = units.length * questionsPerUnit;
  const slotMarks = Math.floor(targetMarks / totalQuestions);
  console.log('Slot marks:', slotMarks);
  console.log('Total questions:', totalQuestions);
  console.log('Total marks:', slotMarks * totalQuestions);
  
  const setOffset = 0; // Set A
  const questionGroups = [];
  for (const unit of units) {
    const unitQuestions = byUnit[unit];
    const needed = questionsPerUnit;
    const start = setOffset;
    const selected = unitQuestions.slice(start, start + needed);
    
    console.log('\n' + unit + ': ' + unitQuestions.length + ' questions available, selecting ' + selected.length + ' (indices ' + start + '-' + (start+needed-1) + ')');
    selected.forEach((q, i) => console.log('  ' + (i+1) + '. ' + q.text?.substring(0,60) + '...'));
    
    if (selected.length < needed) {
      throw new Error('Not enough approved questions in unit ' + unit + ' for Set ' + set + ' (need ' + needed + ' from index ' + start + ', have ' + unitQuestions.length + ')');
    }
    
    const subQuestions = selected.map((q, si) => ({
      label: String.fromCharCode(97 + si),
      text: q.text || q.modelAnswer || 'Question text unavailable',
      marks: slotMarks,
      bloomLevel: q.bloomLevel,
      difficulty: q.difficulty,
      co: q.co,
    }));
    
    const groupMarks = subQuestions.reduce((s, sq) => s + sq.marks, 0);
    questionGroups.push({
      number: questionGroups.length + 1,
      unit,
      type: 'compulsory',
      questions: [{
        label: 'Q.' + (questionGroups.length + 1),
        marks: groupMarks,
        subQuestions,
      }],
      totalMarks: groupMarks,
    });
  }
  
  console.log('\n=== GENERATED PAPER ===');
  console.log('Question groups:', questionGroups.length);
  let totalMarks = 0;
  for (const group of questionGroups) {
    console.log('\nGroup ' + group.number + ' (' + group.unit + '): ' + group.totalMarks + ' marks');
    for (const q of group.questions) {
      for (const sq of q.subQuestions) {
        console.log('  ' + q.label + sq.label.toUpperCase() + ': ' + sq.marks + ' marks - ' + sq.text?.substring(0,60) + '...');
        totalMarks += sq.marks;
      }
    }
  }
  console.log('\nTotal marks:', totalMarks);
  
  // Test Set B
  console.log('\n\n=== SET B ===');
  const setOffsetB = 2;
  for (const unit of units) {
    const unitQuestions = byUnit[unit];
    const selected = unitQuestions.slice(setOffsetB, setOffsetB + 2);
    console.log(unit + ': selecting ' + selected.length + ' questions');
  }
  
  // Test Set C
  console.log('\n=== SET C ===');
  const setOffsetC = 4;
  for (const unit of units) {
    const unitQuestions = byUnit[unit];
    const selected = unitQuestions.slice(setOffsetC, setOffsetC + 2);
    console.log(unit + ': selecting ' + selected.length + ' questions');
  }
}

await mongoose.disconnect();