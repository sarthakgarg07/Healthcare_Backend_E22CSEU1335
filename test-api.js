/**
 * Simple API test script
 * Run with: node test-api.js
 */

const baseURL = 'http://localhost:3000/api';

// Test data
const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'password123'
};

const testPatient = {
  name: 'John Patient',
  email: 'john.patient@example.com',
  phone: '+1234567890',
  date_of_birth: '1990-01-01',
  address: '123 Main St, City, State',
  medical_history: 'No known allergies'
};

const testDoctor = {
  name: 'Dr. Jane Smith',
  email: 'jane.smith@hospital.com',
  phone: '+1987654321',
  specialization: 'Cardiology',
  license_number: 'MD123456',
  experience_years: 10
};

let authToken = '';

// Helper function to make API calls
async function apiCall(method, endpoint, data = null, token = null) {
  const url = `${baseURL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    }
  };

  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    const result = await response.json();
    
    console.log(`${method} ${endpoint}:`, response.status, result);
    return { response, result };
  } catch (error) {
    console.error(`Error in ${method} ${endpoint}:`, error.message);
    return { error };
  }
}

// Test functions
async function testHealthCheck() {
  console.log('\n🏥 Testing Health Check...');
  await apiCall('GET', '/health');
}

async function testUserRegistration() {
  console.log('\n👤 Testing User Registration...');
  const { result } = await apiCall('POST', '/auth/register', testUser);
  if (result && result.success) {
    authToken = result.data.token;
    console.log('✅ Registration successful, token saved');
  }
}

async function testUserLogin() {
  console.log('\n🔐 Testing User Login...');
  const { result } = await apiCall('POST', '/auth/login', {
    email: testUser.email,
    password: testUser.password
  });
  if (result && result.success) {
    authToken = result.data.token;
    console.log('✅ Login successful, token updated');
  }
}

async function testCreatePatient() {
  console.log('\n🏥 Testing Create Patient...');
  await apiCall('POST', '/patients', testPatient, authToken);
}

async function testGetPatients() {
  console.log('\n📋 Testing Get Patients...');
  await apiCall('GET', '/patients', null, authToken);
}

async function testCreateDoctor() {
  console.log('\n👨‍⚕️ Testing Create Doctor...');
  await apiCall('POST', '/doctors', testDoctor, authToken);
}

async function testGetDoctors() {
  console.log('\n👩‍⚕️ Testing Get Doctors...');
  await apiCall('GET', '/doctors', null, authToken);
}

async function testCreateMapping() {
  console.log('\n🔗 Testing Create Patient-Doctor Mapping...');
  await apiCall('POST', '/mappings', {
    patient_id: 1,
    doctor_id: 1,
    notes: 'Regular checkup scheduled'
  }, authToken);
}

async function testGetMappings() {
  console.log('\n📊 Testing Get Mappings...');
  await apiCall('GET', '/mappings', null, authToken);
}

// Main test runner
async function runTests() {
  console.log('🚀 Starting Healthcare Backend API Tests...');
  console.log('Make sure the server is running on http://localhost:3000\n');

  try {
    await testHealthCheck();
    await testUserRegistration();
    await testUserLogin();
    await testCreatePatient();
    await testGetPatients();
    await testCreateDoctor();
    await testGetDoctors();
    await testCreateMapping();
    await testGetMappings();
    
    console.log('\n✅ All tests completed!');
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = {
  runTests,
  apiCall,
  testUser,
  testPatient,
  testDoctor
};
