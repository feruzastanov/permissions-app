const { connect } = require('nats');

async function testRevoke() {
  const connection = await connect({ servers: 'nats://localhost:4222' });
  
  const request = {
    apiKey: 'test-key-123',
    module: 'users',
    action: 'read'
  };
  
  console.log('Testing revoke permission:', request);
  
  try {
    const response = await connection.request('permissions.revoke', JSON.stringify(request));
    const data = JSON.parse(new TextDecoder().decode(response.data));
    console.log('Response:', data);
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  await connection.close();
}

testRevoke().catch(console.error); 