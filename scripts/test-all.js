const { connect } = require('nats');

async function testAllOperations() {
  console.log('🚀 Starting comprehensive permissions test...\n');
  
  const connection = await connect({ servers: 'nats://localhost:4222' });
  
  try {
    // Test 1: Grant permission
    console.log('1️⃣ Testing GRANT permission...');
    const grantRequest = {
      apiKey: 'test-key-123',
      module: 'users',
      action: 'read'
    };
    
    try {
      const grantResponse = await connection.request('permissions.grant', JSON.stringify(grantRequest));
      const grantData = JSON.parse(new TextDecoder().decode(grantResponse.data));
      console.log('✅ Grant Response:', grantData);
    } catch (error) {
      console.log('❌ Grant Error:', error.message);
    }
    
    // Test 2: Check permission (should be true)
    console.log('\n2️⃣ Testing CHECK permission (should be true)...');
    const checkRequest = {
      apiKey: 'test-key-123',
      module: 'users',
      action: 'read'
    };
    
    try {
      const checkResponse = await connection.request('permissions.check', JSON.stringify(checkRequest));
      const checkData = JSON.parse(new TextDecoder().decode(checkResponse.data));
      console.log('✅ Check Response:', checkData);
    } catch (error) {
      console.log('❌ Check Error:', error.message);
    }
    
    // Test 3: List permissions
    console.log('\n3️⃣ Testing LIST permissions...');
    const listRequest = {
      apiKey: 'test-key-123'
    };
    
    try {
      const listResponse = await connection.request('permissions.list', JSON.stringify(listRequest));
      const listData = JSON.parse(new TextDecoder().decode(listResponse.data));
      console.log('✅ List Response:', listData);
    } catch (error) {
      console.log('❌ List Error:', error.message);
    }
    
    // Test 4: Check non-existent permission (should be false)
    console.log('\n4️⃣ Testing CHECK non-existent permission (should be false)...');
    const checkNonExistentRequest = {
      apiKey: 'test-key-123',
      module: 'users',
      action: 'write'
    };
    
    try {
      const checkNonExistentResponse = await connection.request('permissions.check', JSON.stringify(checkNonExistentRequest));
      const checkNonExistentData = JSON.parse(new TextDecoder().decode(checkNonExistentResponse.data));
      console.log('✅ Check Non-existent Response:', checkNonExistentData);
    } catch (error) {
      console.log('❌ Check Non-existent Error:', error.message);
    }
    
    // Test 5: Revoke permission
    console.log('\n5️⃣ Testing REVOKE permission...');
    const revokeRequest = {
      apiKey: 'test-key-123',
      module: 'users',
      action: 'read'
    };
    
    try {
      const revokeResponse = await connection.request('permissions.revoke', JSON.stringify(revokeRequest));
      const revokeData = JSON.parse(new TextDecoder().decode(revokeResponse.data));
      console.log('✅ Revoke Response:', revokeData);
    } catch (error) {
      console.log('❌ Revoke Error:', error.message);
    }
    
    // Test 6: Check permission after revoke (should be false)
    console.log('\n6️⃣ Testing CHECK permission after revoke (should be false)...');
    try {
      const checkAfterRevokeResponse = await connection.request('permissions.check', JSON.stringify(checkRequest));
      const checkAfterRevokeData = JSON.parse(new TextDecoder().decode(checkAfterRevokeResponse.data));
      console.log('✅ Check After Revoke Response:', checkAfterRevokeData);
    } catch (error) {
      console.log('❌ Check After Revoke Error:', error.message);
    }
    
    // Test 7: List permissions after revoke (should be empty)
    console.log('\n7️⃣ Testing LIST permissions after revoke (should be empty)...');
    try {
      const listAfterRevokeResponse = await connection.request('permissions.list', JSON.stringify(listRequest));
      const listAfterRevokeData = JSON.parse(new TextDecoder().decode(listAfterRevokeResponse.data));
      console.log('✅ List After Revoke Response:', listAfterRevokeData);
    } catch (error) {
      console.log('❌ List After Revoke Error:', error.message);
    }
    
    // Test 8: Test with existing data from init.sql
    console.log('\n8️⃣ Testing with existing data (abcd-1234)...');
    const existingCheckRequest = {
      apiKey: 'abcd-1234',
      module: 'trades',
      action: 'create'
    };
    
    try {
      const existingCheckResponse = await connection.request('permissions.check', JSON.stringify(existingCheckRequest));
      const existingCheckData = JSON.parse(new TextDecoder().decode(existingCheckResponse.data));
      console.log('✅ Existing Check Response:', existingCheckData);
    } catch (error) {
      console.log('❌ Existing Check Error:', error.message);
    }
    
    console.log('\n🎉 All tests completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await connection.close();
  }
}

// Handle errors gracefully
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

testAllOperations().catch(console.error); 