import * as dotenv from 'dotenv';
import { DatabaseService } from './services/database';
import { CacheService } from './services/cache';
import { PermissionsService } from './services/permissions';
import { NatsHandler } from './handlers/nats-handler';
import { logServiceStartup, logServiceShutdown, logError } from './utils/logger';

// Load environment variables
dotenv.config();

async function main(): Promise<void> {
  let db: DatabaseService | null = null;
  let cache: CacheService | null = null;
  let natsHandler: NatsHandler | null = null;

  try {
    console.log('🚀 Starting Permissions Microservice...');
    
    // Initialize database service
    console.log('📊 Initializing database service...');
    db = new DatabaseService();
    
    // Test database connection
    const dbHealth = await db.healthCheck();
    if (dbHealth) {
      console.log('✅ Database connection successful');
    } else {
      console.log('⚠️  Database connection failed - will retry on operations');
    }
    
    // Initialize cache service
    console.log('💾 Initializing cache service...');
    cache = new CacheService();
    try {
      await cache.initialize();
      console.log('✅ Cache service initialized');
    } catch (error) {
      console.log('⚠️  Cache service failed to initialize - will retry on operations');
      logError(error as Error, { context: 'Cache initialization failed' });
    }
    
    // Initialize permissions service
    console.log('🔐 Initializing permissions service...');
    const permissionsService = new PermissionsService(db, cache);
    console.log('✅ Permissions service initialized');
    
    // Initialize NATS handler
    console.log('📡 Initializing NATS handler...');
    natsHandler = new NatsHandler(permissionsService);
    try {
      await natsHandler.initialize();
      console.log('✅ NATS handler initialized');
    } catch (error) {
      console.log('⚠️  NATS handler failed to initialize - will retry on operations');
      logError(error as Error, { context: 'NATS handler initialization failed' });
    }
    
    logServiceStartup(4222, process.env.NATS_URL || 'nats://localhost:4222');
    console.log('🎉 Permissions Microservice is ready!');
    console.log('📋 Available operations:');
    console.log('   - permissions.grant');
    console.log('   - permissions.revoke');
    console.log('   - permissions.check');
    console.log('   - permissions.list');
    
    // Keep the process running
    process.on('SIGINT', async () => {
      console.log('\n🛑 Shutting down gracefully...');
      logServiceShutdown();
      await cleanup(db, cache, natsHandler);
      process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
      console.log('\n🛑 Shutting down gracefully...');
      logServiceShutdown();
      await cleanup(db, cache, natsHandler);
      process.exit(0);
    });
    
  } catch (error) {
    logError(error as Error, { context: 'Service initialization failed' });
    console.error('❌ Service initialization failed:', error);
    await cleanup(db, cache, natsHandler);
    process.exit(1);
  }
}

async function cleanup(
  db: DatabaseService | null, 
  cache: CacheService | null, 
  natsHandler: NatsHandler | null
): Promise<void> {
  try {
    if (natsHandler) {
      await natsHandler.close();
      console.log('✅ NATS handler closed');
    }
    if (cache) {
      await cache.close();
      console.log('✅ Cache service closed');
    }
    if (db) {
      await db.close();
      console.log('✅ Database service closed');
    }
  } catch (error) {
    logError(error as Error, { context: 'Cleanup failed' });
    console.error('❌ Cleanup failed:', error);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logError(error, { context: 'Uncaught exception' });
  console.error('❌ Uncaught exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logError(reason as Error, { context: 'Unhandled rejection' });
  console.error('❌ Unhandled rejection:', reason);
  process.exit(1);
});

// Start the application
main().catch((error) => {
  logError(error, { context: 'Main function failed' });
  console.error('❌ Main function failed:', error);
  process.exit(1);
}); 