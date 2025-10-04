const axios = require('axios');

async function testLogin() {
  const testCredentials = [
    { email: 'admin@acme.com', password: 'password123' },
    { email: 'admin@acme.com', password: 'admin123' },
    { email: 'manager@acme.com', password: 'password123' },
  ];

  console.log('🔐 Testing Login Endpoint\n');
  console.log('Backend URL: http://localhost:5000');
  console.log('Endpoint: POST /api/auth/login\n');

  for (const cred of testCredentials) {
    console.log(`\n📧 Testing: ${cred.email} / ${cred.password}`);
    console.log('─'.repeat(50));
    
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', cred, {
        headers: { 'Content-Type': 'application/json' }
      });
      
      console.log('✅ SUCCESS!');
      console.log('Status:', response.status);
      console.log('Response:', JSON.stringify(response.data, null, 2));
      
    } catch (error) {
      console.log('❌ FAILED');
      if (error.response) {
        console.log('Status:', error.response.status);
        console.log('Error:', error.response.data);
      } else {
        console.log('Error:', error.message);
      }
    }
  }
  
  console.log('\n\n💡 If all attempts failed, the password might be different.');
  console.log('👉 Try registering a new user at: http://localhost:3001/auth/signup');
}

testLogin();
