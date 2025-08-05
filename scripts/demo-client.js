const { PermissionsClient } = require('../dist/client/permissions-client');

async function demoClient() {
  console.log('🚀 Starting client library demo...\n');
  
  const client = new PermissionsClient();
  
  try {
    await client.connect();
    console.log('✅ Connected to NATS');
    
    // Demo 1: Grant permissions
    console.log('\n1️⃣ Granting permissions...');
    await client.grantPermission('demo-key', 'users', 'read');
    await client.grantPermission('demo-key', 'users', 'write');
    await client.grantPermission('demo-key', 'trades', 'create');
    console.log('✅ Permissions granted');
    
    // Demo 2: Check permissions
    console.log('\n2️⃣ Checking permissions...');
    const hasUserRead = await client.checkPermission('demo-key', 'users', 'read');
    const hasUserWrite = await client.checkPermission('demo-key', 'users', 'write');
    const hasTradeCreate = await client.checkPermission('demo-key', 'trades', 'create');
    const hasNonExistent = await client.checkPermission('demo-key', 'users', 'delete');
    
    console.log('✅ User read permission:', hasUserRead);
    console.log('✅ User write permission:', hasUserWrite);
    console.log('✅ Trade create permission:', hasTradeCreate);
    console.log('✅ Non-existent permission:', hasNonExistent);
    
    // Demo 3: List all permissions
    console.log('\n3️⃣ Listing all permissions...');
    const permissions = await client.listPermissions('demo-key');
    console.log('✅ All permissions:', permissions);
    
    // Demo 4: Revoke a permission
    console.log('\n4️⃣ Revoking user write permission...');
    await client.revokePermission('demo-key', 'users', 'write');
    console.log('✅ Permission revoked');
    
    // Demo 5: Check after revoke
    console.log('\n5️⃣ Checking after revoke...');
    const hasUserWriteAfter = await client.checkPermission('demo-key', 'users', 'write');
    console.log('✅ User write permission after revoke:', hasUserWriteAfter);
    
    // Demo 6: List permissions after revoke
    console.log('\n6️⃣ Listing permissions after revoke...');
    const permissionsAfter = await client.listPermissions('demo-key');
    console.log('✅ Permissions after revoke:', permissionsAfter);
    
    console.log('\n🎉 Client demo completed successfully!');
    
  } catch (error) {
    console.error('❌ Client demo failed:', error.message);
  } finally {
    await client.close();
    console.log('✅ Client connection closed');
  }
}

// Handle errors gracefully
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

demoClient().catch(console.error); 