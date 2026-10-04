const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@test.com', password: 'password123' })
});
const data = await response.json();
console.log('Login:', data);

if (data.data?.token) {
  const token = data.data.token;
  
  // Test shared questions API
  const response2 = await fetch('http://localhost:5000/api/questions/shared?subjectId=cryptography-network-security&limit=100', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const data2 = await response2.json();
  console.log('CNS Shared Questions:', data2.data?.questions?.length);
  if (data2.data?.questions?.length > 0) {
    console.log('First CNS:', data2.data.questions[0].unit, '|', data2.data.questions[0].reviewStatus, '|', data2.data.questions[0].extractionStatus);
  }
  
  const response3 = await fetch('http://localhost:5000/api/questions/shared?subjectId=big-data-analytics&limit=100', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const data3 = await response3.json();
  console.log('BDA Shared Questions:', data3.data?.questions?.length);
  if (data3.data?.questions?.length > 0) {
    console.log('First BDA:', data3.data.questions[0].unit, '|', data3.data.questions[0].reviewStatus, '|', data3.data.questions[0].extractionStatus);
  }
}