const axios = require('axios');

async function testLibreApi() {
  console.log('Testing LibreView API endpoints...\n');
  
  const testCredentials = {
    email: 'librelinkupdesktop-ch@poopjournal.rocks',
    password: 'HV~xgT-XxKvm>S>8wr,JnhDxNypbj('
  };

  // Test different API endpoint patterns
  const testCases = [
    {
      name: 'Direct API (no region)',
      url: 'https://api.libreview.io/auth/login',
      method: 'POST',
      data: testCredentials,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'product': 'llu.android',
        'version': '4.7.0'
      }
    },
    {
      name: 'EU Region API',
      url: 'https://api-eu.libreview.io/auth/login',
      method: 'POST',
      data: testCredentials,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'product': 'llu.android',
        'version': '4.7.0'
      }
    },
    {
      name: 'US Region API',
      url: 'https://api-us.libreview.io/auth/login',
      method: 'POST',
      data: testCredentials,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'product': 'llu.android',
        'version': '4.7.0'
      }
    },
    {
      name: 'Global API with /llu path',
      url: 'https://api.libreview.io/llu/auth/login',
      method: 'POST',
      data: testCredentials,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'product': 'llu.android',
        'version': '4.7.0'
      }
    },
    {
      name: 'EU Region with /llu path',
      url: 'https://api-eu.libreview.io/llu/auth/login',
      method: 'POST',
      data: testCredentials,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'product': 'llu.android',
        'version': '4.7.0'
      }
    },
    {
      name: 'LibreLinkUp Direct',
      url: 'https://api.libreview.io/llu/auth/login',
      method: 'POST',
      data: {
        email: testCredentials.email,
        password: testCredentials.password,
        domain: "LL"  // Add domain parameter
      },
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'product': 'llu.android',
        'version': '4.7.0'
      }
    }
  ];

  for (const testCase of testCases) {
    console.log(`\n=== Testing: ${testCase.name} ===`);
    console.log(`URL: ${testCase.url}`);
    
    try {
      const response = await axios({
        method: testCase.method,
        url: testCase.url,
        data: testCase.data,
        headers: testCase.headers,
        timeout: 10000
      });
      
      console.log(`✓ Status: ${response.status}`);
      
      if (response.data?.data?.authTicket?.token) {
        console.log('✓ TOKEN FOUND!');
        console.log(`Token (first 20 chars): ${response.data.data.authTicket.token.substring(0, 20)}...`);
        return {
          success: true,
          endpoint: testCase.url,
          token: response.data.data.authTicket.token
        };
      } else if (response.data?.authTicket?.token) {
        console.log('✓ TOKEN FOUND!');
        console.log(`Token (first 20 chars): ${response.data.authTicket.token.substring(0, 20)}...`);
        return {
          success: true,
          endpoint: testCase.url,
          token: response.data.authTicket.token
        };
      } else if (response.data?.token) {
        console.log('✓ TOKEN FOUND!');
        console.log(`Token (first 20 chars): ${response.data.token.substring(0, 20)}...`);
        return {
          success: true,
          endpoint: testCase.url,
          token: response.data.token
        };
      } else {
        console.log('✗ No token in response');
        console.log('Response:', JSON.stringify(response.data, null, 2));
      }
    } catch (error) {
      if (error.response) {
        console.log(`✗ Status: ${error.response.status}`);
        console.log('Error:', error.response.data?.message || error.response.statusText);
        
        if (error.response.data) {
          console.log('Response data:', JSON.stringify(error.response.data, null, 2));
        }
      } else if (error.request) {
        console.log('✗ No response received');
        console.log('Error:', error.message);
      } else {
        console.log('✗ Request setup error:', error.message);
      }
    }
    
    // Wait 1 second between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('\n=== All endpoints tested, no success ===');
  return { success: false };
}

// Also test the base URLs without login
async function testBaseUrls() {
  console.log('\n\n=== Testing Base URLs (GET requests) ===\n');
  
  const baseUrls = [
    'https://api.libreview.io',
    'https://api-eu.libreview.io',
    'https://api-us.libreview.io',
    'https://api.libreview.io/llu',
    'https://api-eu.libreview.io/llu',
    'https://api-us.libreview.io/llu',
  ];
  
  for (const url of baseUrls) {
    console.log(`Testing: ${url}`);
    try {
      const response = await axios.get(url, { timeout: 5000 });
      console.log(`✓ Status: ${response.status}`);
      console.log('Response:', JSON.stringify(response.data, null, 2));
    } catch (error) {
      if (error.response) {
        console.log(`✗ Status: ${error.response.status}`);
        console.log('Error:', error.response.data?.message || error.response.statusText);
      } else {
        console.log('✗ Error:', error.message);
      }
    }
    console.log('---');
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

// Run tests
async function runTests() {
  console.log('Starting LibreView API tests...');
  
  // First test base URLs
  await testBaseUrls();
  
  // Then test login endpoints
  const result = await testLibreApi();
  
  if (result.success) {
    console.log('\n✅ SUCCESS! Working endpoint found:');
    console.log(`Endpoint: ${result.endpoint}`);
    console.log(`Token: ${result.token.substring(0, 30)}...`);
  } else {
    console.log('\n❌ No working endpoint found.');
    console.log('\nPossible issues:');
    console.log('1. The API endpoints have changed');
    console.log('2. The account is locked/temporarily blocked');
    console.log('3. The credentials are incorrect');
    console.log('4. Network/firewall issues');
  }
}

runTests().catch(console.error);