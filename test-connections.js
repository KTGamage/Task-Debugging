const axios = require('axios');

// Use the token from your previous test
const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6Ik...'; 

async function testConnections() {
  try {
    const response = await axios({
      method: 'GET',
      url: 'https://api.libreview.io/llu/connections',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'product': 'llu.android',
        'version': '4.7.0',
        'Authorization': `Bearer ${testToken}`
      }
    });
    
    console.log('Connections response:', JSON.stringify(response.data, null, 2));
    
    if (response.data?.data?.[0]) {
      const patientId = response.data.data[0].patientId;
      console.log('Patient ID:', patientId);
      
      // Test graph endpoint
      if (patientId) {
        const graphResponse = await axios({
          method: 'GET',
          url: `https://api.libreview.io/llu/connections/${patientId}/graph`,
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'product': 'llu.android',
            'version': '4.7.0',
            'Authorization': `Bearer ${testToken}`
          }
        });
        
        console.log('Graph response:', JSON.stringify(graphResponse.data, null, 2));
      }
    }
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

testConnections();