const { connect } = require('nats');

async function testList() {
  const connection = await connect({ servers: 'nats://localhost:4222' });
  
  const request = {
    apiKey: 'abcd-1234'
  };
  
  console.log('Testing list permissions:', request);
  
  try {
    const response = await connection.request('permissions.list', JSON.stringify(request));
    const data = JSON.parse(new TextDecoder().decode(response.data));
    console.log('Response:', data);
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  await connection.close();
}

testList().catch(console.error); 