// Test file for commission functionality
const axios = require('axios');

const BASE_URL = 'http://localhost:8080/api/ground-manager';

// Test commission details endpoint
async function testCommissionDetails() {
  try {
    console.log('Testing commission details endpoint...');
    const response = await axios.get(`${BASE_URL}/commission/details`, {
      withCredentials: true
    });
    console.log('Commission details response:', response.data);
  } catch (error) {
    console.error('Error testing commission details:', error.response?.data || error.message);
  }
}

// Test commission payment endpoint
async function testCommissionPayment() {
  try {
    console.log('Testing commission payment endpoint...');
    const paymentData = {
      paymentMethod: 'credit_card',
      cardDetails: {
        number: '1234 5678 9012 3456',
        expiry: '12/25',
        cvv: '123',
        name: 'Test User'
      }
    };
    
    const response = await axios.post(`${BASE_URL}/commission/pay`, paymentData, {
      withCredentials: true
    });
    console.log('Commission payment response:', response.data);
  } catch (error) {
    console.error('Error testing commission payment:', error.response?.data || error.message);
  }
}

// Test commission history endpoint
async function testCommissionHistory() {
  try {
    console.log('Testing commission history endpoint...');
    const response = await axios.get(`${BASE_URL}/commission/history`, {
      withCredentials: true
    });
    console.log('Commission history response:', response.data);
  } catch (error) {
    console.error('Error testing commission history:', error.response?.data || error.message);
  }
}

// Run all tests
async function runTests() {
  console.log('Starting commission functionality tests...\n');
  
  await testCommissionDetails();
  console.log('\n' + '='.repeat(50) + '\n');
  
  await testCommissionPayment();
  console.log('\n' + '='.repeat(50) + '\n');
  
  await testCommissionHistory();
  console.log('\n' + '='.repeat(50) + '\n');
  
  console.log('All tests completed!');
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = {
  testCommissionDetails,
  testCommissionPayment,
  testCommissionHistory,
  runTests
};
