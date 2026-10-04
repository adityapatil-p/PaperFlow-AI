const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@test.com', password: 'password123' })
});
const data = await response.json();

if (data.data?.token) {
  const token = data.data.token;
  
  // Test shared questions API for CNS
  const response2 = await fetch('http://localhost:5000/api/questions/shared?subjectId=cryptography-network-security&limit=100', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const data2 = await response2.json();
  console.log('CNS Shared Questions:', data2.data?.questions?.length);
  
  const units = {};
  for (const q of data2.data.questions) {
    const unit = q.unit || 'EMPTY';
    units[unit] = (units[unit] || 0) + 1;
  }
  console.log('CNS Unit distribution:', units);
  
  // Test shared questions API for BDA
  const response3 = await fetch('http://localhost:5000/api/questions/shared?subjectId=big-data-analytics&limit=100', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const data3 = await response3.json();
  console.log('BDA Shared Questions:', data3.data?.questions?.length);
  
  const units2 = {};
  for (const q of data3.data.questions) {
    const unit = q.unit || 'EMPTY';
    units2[unit] = (units2[unit] || 0) + 1;
  }
  console.log('BDA Unit distribution:', units2);
}