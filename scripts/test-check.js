const { connect } = require('nats');

async function testCheck() {
  const connection = await connect({ servers: 'nats://localhost:4222' });
  
  const request = {
    apiKey: 'abcd-1234',
    module: 'trades',
    action: 'create'
  };
  
  console.log('Testing check permission:', request);
  
  try {
    const response = await connection.request('permissions.check', JSON.stringify(request));
    const data = JSON.parse(new TextDecoder().decode(response.data));
    console.log('Response:', data);
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  await connection.close();
}

testCheck().catch(console.error); 