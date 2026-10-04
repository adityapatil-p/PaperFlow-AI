const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/paperflow').then(async () => {
  const db = mongoose.connection.db;
  const update = { reviewStatus: 'Approved', extractionStatus: 'Verified' };
  
  const resultCNS = await db.collection('questions').updateMany(
    { subjectId: 'cryptography-network-security' },
    { $set: update }
  );
  console.log('CNS Updated:', resultCNS.modifiedCount);
  
  const resultBDA = await db.collection('questions').updateMany(
    { subjectId: 'big-data-analytics' },
    { $set: update }
  );
  console.log('BDA Updated:', resultBDA.modifiedCount);
  
  const countCNS = await db.collection('questions').countDocuments({subjectId: 'cryptography-network-security', reviewStatus: 'Approved', extractionStatus: 'Verified'});
  console.log('CNS Approved+Verified:', countCNS);
  
  const countBDA = await db.collection('questions').countDocuments({subjectId: 'big-data-analytics', reviewStatus: 'Approved', extractionStatus: 'Verified'});
  console.log('BDA Approved+Verified:', countBDA);
  
  for (const unit of ['UNIT-I', 'UNIT-II', 'UNIT-III', 'UNIT-IV', 'UNIT-V']) {
    const count = await db.collection('questions').countDocuments({subjectId: 'cryptography-network-security', unit: unit, reviewStatus: 'Approved', extractionStatus: 'Verified'});
    console.log('  CNS ' + unit + ': ' + count);
  }
  
  for (const unit of ['UNIT 1', 'UNIT 2', 'UNIT 3', 'UNIT 4', 'UNIT 5']) {
    const count = await db.collection('questions').countDocuments({subjectId: 'big-data-analytics', unit: unit, reviewStatus: 'Approved', extractionStatus: 'Verified'});
    console.log('  BDA ' + unit + ': ' + count);
  }
  
  process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });