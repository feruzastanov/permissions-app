# Testing Guide for Permissions Microservice

This guide provides comprehensive instructions for testing the permissions microservice.

## Prerequisites

1. **Install Dependencies:**

   ```bash
   npm install
   ```

2. **Build the Project:**

   ```bash
   npm run build
   ```

3. **Start Infrastructure Services:**

   ```bash
   # Start PostgreSQL and NATS using Docker
   docker-compose up -d postgres nats

   # Or start them manually if you have them installed
   # PostgreSQL should be running on localhost:5432
   # NATS should be running on localhost:4222
   ```

## Testing Methods

### Method 1: Using Test Scripts

The project includes several test scripts in the `scripts/` directory:

#### 1. Comprehensive Test

```bash
node scripts/test-all.js
```

This script tests all operations in sequence:

- Grant permission
- Check permission (should be true)
- List permissions
- Check non-existent permission (should be false)
- Revoke permission
- Check permission after revoke (should be false)
- List permissions after revoke (should be empty)
- Test with existing data from init.sql

#### 2. Individual Operation Tests

```bash
# Test grant operation
node scripts/test-grant.js

# Test revoke operation
node scripts/test-revoke.js

# Test check operation
node scripts/test-check.js

# Test list operation
node scripts/test-list.js
```

#### 3. Client Library Demo

```bash
node scripts/demo-client.js
```

This demonstrates how to use the client library in other applications.

### Method 2: Using NATS CLI

If you have the NATS CLI installed:

```bash
# Grant permission
nats req permissions.grant '{"apiKey":"test-key","module":"users","action":"read"}'

# Check permission
nats req permissions.check '{"apiKey":"test-key","module":"users","action":"read"}'

# List permissions
nats req permissions.list '{"apiKey":"test-key"}'

# Revoke permission
nats req permissions.revoke '{"apiKey":"test-key","module":"users","action":"read"}'
```

### Method 3: Using the Client Library

Create a new file `test-client.js`:

```javascript
const { PermissionsClient } = require("./dist/client/permissions-client");

async function test() {
  const client = new PermissionsClient();
  await client.connect();

  try {
    // Grant permission
    await client.grantPermission("my-key", "users", "read");
    console.log("Permission granted");

    // Check permission
    const hasPermission = await client.checkPermission(
      "my-key",
      "users",
      "read"
    );
    console.log("Has permission:", hasPermission);

    // List permissions
    const permissions = await client.listPermissions("my-key");
    console.log("All permissions:", permissions);

    // Revoke permission
    await client.revokePermission("my-key", "users", "read");
    console.log("Permission revoked");
  } finally {
    await client.close();
  }
}

test().catch(console.error);
```

Run it:

```bash
node test-client.js
```

## Expected Test Results

### Successful Operations

1. **Grant Permission:**

   ```json
   { "status": "ok" }
   ```

2. **Check Permission (exists):**

   ```json
   { "allowed": true }
   ```

3. **Check Permission (doesn't exist):**

   ```json
   { "allowed": false }
   ```

4. **List Permissions:**

   ```json
   {
     "permissions": [
       { "module": "users", "action": "read" },
       { "module": "trades", "action": "create" }
     ]
   }
   ```

5. **Revoke Permission:**
   ```json
   { "status": "ok" }
   ```

### Error Responses

1. **Invalid Payload:**

   ```json
   {
     "error": {
       "code": "invalid_payload",
       "message": "API key is required and must be a string"
     }
   }
   ```

2. **Permission Not Found:**

   ```json
   {
     "error": {
       "code": "apiKey_not_found",
       "message": "Permission not found"
     }
   }
   ```

3. **Database Error:**
   ```json
   {
     "error": {
       "code": "db_error",
       "message": "Database operation failed"
     }
   }
   ```

## Testing Scenarios

### Scenario 1: Basic Permission Management

1. Grant a permission to an API key
2. Check that the permission exists
3. List all permissions for the API key
4. Revoke the permission
5. Verify the permission no longer exists

### Scenario 2: Cache Behavior

1. Grant multiple permissions to an API key
2. Check permissions (should use cache)
3. Revoke one permission
4. Check permissions again (cache should be updated)

### Scenario 3: Error Handling

1. Try to grant permission with invalid data
2. Try to check permission for non-existent API key
3. Try to revoke non-existent permission
4. Verify proper error responses

### Scenario 4: Performance Testing

1. Grant many permissions to different API keys
2. Check permissions repeatedly (should use cache)
3. Monitor response times
4. Verify cache invalidation works correctly

## Monitoring and Debugging

### Logs

The service provides structured JSON logs. Look for:

- Request/response logs
- Database operation logs
- Cache operation logs
- Error logs

### Health Checks

Check service health:

```bash
# Database health
psql -h localhost -U permissions_user -d permissions_db -c "SELECT 1"

# NATS health
curl http://localhost:8222/healthz
```

### Common Issues

1. **Connection Refused:**

   - Ensure PostgreSQL is running on port 5432
   - Ensure NATS is running on port 4222
   - Check firewall settings

2. **Authentication Errors:**

   - Verify database credentials in `.env` file
   - Ensure database user has proper permissions

3. **Cache Errors:**

   - Check NATS JetStream is enabled
   - Verify NATS KV bucket creation

4. **Build Errors:**
   - Run `npm install` to install dependencies
   - Run `npm run build` to compile TypeScript

## Performance Testing

### Load Testing

Use a tool like Artillery or k6 to test performance:

```javascript
// artillery.yml
config:
  target: 'nats://localhost:4222'
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - name: "Permission checks"
    flow:
      - function: "checkPermission"
```

### Benchmarking

Test different scenarios:

- Cache hit vs cache miss performance
- Database operation performance
- Concurrent request handling
- Memory usage under load

## Integration Testing

### With Other Services

1. Create a simple client application
2. Test permission checks in real scenarios
3. Verify cache consistency across multiple clients
4. Test error handling and recovery

### End-to-End Testing

1. Start the complete stack (PostgreSQL, NATS, Permissions Service)
2. Run comprehensive test suite
3. Verify all operations work correctly
4. Check logs for any issues

## Troubleshooting

### Service Won't Start

1. Check all dependencies are installed
2. Verify environment variables are set
3. Ensure infrastructure services are running
4. Check logs for specific error messages

### Tests Failing

1. Ensure the service is running
2. Check NATS connection
3. Verify database connectivity
4. Look at service logs for errors

### Performance Issues

1. Check database connection pool settings
2. Monitor cache hit rates
3. Verify database indexes are created
4. Check NATS server configuration

## Next Steps

After successful testing:

1. Deploy to staging environment
2. Run integration tests
3. Performance test under load
4. Deploy to production
5. Monitor logs and metrics
