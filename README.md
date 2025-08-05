# Permissions Microservice

A Node.js + TypeScript microservice for managing API key permissions using NATS RPC and PostgreSQL with caching.

## Features

- **RPC Communication**: Uses NATS.io for request/reply communication
- **Database Storage**: PostgreSQL with raw SQL queries (no ORM)
- **Caching**: NATS Key-Value store for caching permissions
- **Type Safety**: Full TypeScript support with typed interfaces
- **Structured Logging**: JSON logs with Winston
- **Error Handling**: Comprehensive error handling with error codes
- **Validation**: Input validation for all requests
- **Graceful Shutdown**: Proper cleanup on service termination

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client App    │    │  Permissions    │    │   PostgreSQL    │
│                 │◄──►│   Microservice  │◄──►│   Database      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   NATS KV       │
                       │   Cache         │
                       └─────────────────┘
```

## Prerequisites

- Node.js 18+
- Docker and Docker Compose
- PostgreSQL 15+
- NATS Server 2.10+

## Quick Start

1. **Clone and install dependencies:**

   ```bash
   npm install
   ```

2. **Start infrastructure services:**

   ```bash
   docker-compose up -d postgres nats
   ```

3. **Build and start the service:**
   ```bash
   npm run build
   npm start
   ```

## Environment Variables

Create a `.env` file based on `env.example`:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=permissions_db
DB_USER=permissions_user
DB_PASSWORD=permissions_pass

# NATS Configuration
NATS_URL=nats://localhost:4222

# Application Configuration
LOG_LEVEL=info
NODE_ENV=development
```

## API Reference

### Grant Permission

**Topic:** `permissions.grant`

**Request:**

```json
{
  "apiKey": "abcd-1234",
  "module": "trades",
  "action": "create"
}
```

**Response:**

```json
{
  "status": "ok"
}
```

### Revoke Permission

**Topic:** `permissions.revoke`

**Request:**

```json
{
  "apiKey": "abcd-1234",
  "module": "trades",
  "action": "create_manual"
}
```

**Response:**

```json
{
  "status": "ok"
}
```

### Check Permission

**Topic:** `permissions.check`

**Request:**

```json
{
  "apiKey": "abcd-1234",
  "module": "trades",
  "action": "create"
}
```

**Response:**

```json
{
  "allowed": true
}
```

### List Permissions

**Topic:** `permissions.list`

**Request:**

```json
{
  "apiKey": "abcd-1234"
}
```

**Response:**

```json
{
  "permissions": [
    { "module": "trades", "action": "create" },
    { "module": "trades", "action": "create_manual" }
  ]
}
```

### Error Response Format

```json
{
  "error": {
    "code": "apiKey_not_found",
    "message": "Permission not found"
  }
}
```

## Error Codes

- `apiKey_not_found` - API key or permission not found
- `db_error` - Database operation failed
- `cache_error` - Cache operation failed
- `invalid_payload` - Invalid request payload
- `nats_error` - NATS communication error
- `unknown_error` - Unexpected error

## Testing

### Using Test Scripts

1. **Test Grant Permission:**

   ```bash
   node scripts/test-grant.js
   ```

2. **Test Revoke Permission:**

   ```bash
   node scripts/test-revoke.js
   ```

3. **Test Check Permission:**

   ```bash
   node scripts/test-check.js
   ```

4. **Test List Permissions:**
   ```bash
   node scripts/test-list.js
   ```

### Using NATS CLI

1. **Grant permission:**

   ```bash
   nats req permissions.grant '{"apiKey":"test-key","module":"users","action":"read"}'
   ```

2. **Check permission:**

   ```bash
   nats req permissions.check '{"apiKey":"abcd-1234","module":"trades","action":"create"}'
   ```

3. **List permissions:**
   ```bash
   nats req permissions.list '{"apiKey":"abcd-1234"}'
   ```

### Using Client Library

```typescript
import { PermissionsClient } from "./src/client/permissions-client";

async function example() {
  const client = new PermissionsClient();
  await client.connect();

  try {
    // Grant permission
    await client.grantPermission("test-key", "users", "read");

    // Check permission
    const hasPermission = await client.checkPermission(
      "test-key",
      "users",
      "read"
    );
    console.log("Has permission:", hasPermission);

    // List permissions
    const permissions = await client.listPermissions("test-key");
    console.log("Permissions:", permissions);

    // Revoke permission
    await client.revokePermission("test-key", "users", "read");
  } finally {
    await client.close();
  }
}
```

## Development

### Project Structure

```
src/
├── types/           # TypeScript type definitions
├── services/        # Business logic services
│   ├── database.ts  # PostgreSQL operations
│   ├── cache.ts     # NATS KV cache
│   └── permissions.ts # Main permissions service
├── handlers/        # Request handlers
│   └── nats-handler.ts # NATS message handler
├── utils/           # Utilities
│   ├── logger.ts    # Logging utilities
│   └── validation.ts # Input validation
├── client/          # Client library
│   └── permissions-client.ts
└── index.ts         # Application entry point
```

### Available Scripts

- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start the production server
- `npm run dev` - Start development server with hot reload
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run type-check` - TypeScript type checking

### Database Schema

```sql
CREATE TABLE permissions (
    id SERIAL PRIMARY KEY,
    api_key VARCHAR(255) NOT NULL,
    module VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(api_key, module, action)
);
```

## Monitoring and Logging

The service provides structured JSON logging for:

- Request/response logging
- Database operations
- Cache operations
- Error logging
- Service lifecycle events

Logs include timestamps, correlation IDs, and contextual information.

## Performance Considerations

- **Caching**: Permissions are cached in NATS KV with TTL
- **Connection Pooling**: PostgreSQL connection pooling for database operations
- **Graceful Fallback**: Cache failures don't break core functionality
- **Indexing**: Database indexes on frequently queried columns

## Security

- Input validation for all API keys, modules, and actions
- SQL injection protection through parameterized queries
- Error message sanitization
- Structured error responses without sensitive information

## Deployment

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 4222
CMD ["npm", "start"]
```

### Environment Variables for Production

```env
NODE_ENV=production
LOG_LEVEL=warn
DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=permissions_db
DB_USER=permissions_user
DB_PASSWORD=secure-password
NATS_URL=nats://your-nats-server:4222
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run linting and tests
6. Submit a pull request

## License

MIT License - see LICENSE file for details.
