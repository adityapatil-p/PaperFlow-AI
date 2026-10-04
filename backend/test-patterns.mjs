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
  
  async function testSubject(subjectId, subjectName) {
    console.log(`\n=== ${subjectName} ===`);
    const resp = await fetch(`http://localhost:5000/api/questions/shared?subjectId=${subjectId}&limit=100`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    const d = await resp.json();
    const questions = d.data.questions.map((q) => ({
      id: q._id,
      text: q.questionText,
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
    console.log(`${subjectName} approved+verified questions:`, questions.length);
    
    // Test each pattern
    for (const totalMarks of [70, 50, 35]) {
      console.log(`\n--- ${subjectName} ${totalMarks} marks ---`);
      // Simulate pattern selection logic
      // 70 -> RTMNU_BTECH_70, 50 -> PAPERFLOW_CUSTOM_50, 35 -> PAPERFLOW_CUSTOM_35
      // We'll just log expected structure
      if (totalMarks === 70) {
        console.log('Pattern: RTMNU 70-Mark (7 per part)');
      } else if (totalMarks === 50) {
        console.log('Pattern: Custom 50-Mark (5 per part)');
      } else if (totalMarks === 35) {
        console.log('Pattern: Custom 35-Mark (3+4 per alt)');
      }
    }
  }
  
  await testSubject('cryptography-network-security', 'CNS');
  await testSubject('big-data-analytics', 'BDA');
}

await mongoose.disconnect();