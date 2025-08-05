import { connect, NatsConnection, JetStreamClient, KV } from 'nats';
import { Permission, CACHE_CONFIG } from '../types';
import { logCacheOperation, logError } from '../utils/logger';

export class CacheService {
  private connection: NatsConnection | null = null;
  private jetstream: JetStreamClient | null = null;
  private kv: KV | null = null;

  async initialize(): Promise<void> {
    try {
      const natsUrl = process.env.NATS_URL || 'nats://localhost:4222';
      this.connection = await connect({ servers: natsUrl });
      
      this.jetstream = this.connection.jetstream();
      
      // Create KV bucket if it doesn't exist
      this.kv = await this.jetstream.views.kv(CACHE_CONFIG.BUCKET_NAME, {
        history: 1,
        ttl: CACHE_CONFIG.TTL,
      });
      
      logCacheOperation('initialize', 'cache_service', true);
    } catch (error) {
      logCacheOperation('initialize', 'cache_service', false, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  async getPermissions(apiKey: string): Promise<Permission[] | null> {
    if (!this.kv) {
      throw new Error('Cache not initialized');
    }

    try {
      const entry = await this.kv.get(apiKey);
      
      if (!entry || !entry.value) {
        logCacheOperation('get', apiKey, false, 'Key not found');
        return null;
      }

      const permissions = JSON.parse(new TextDecoder().decode(entry.value)) as Permission[];
      logCacheOperation('get', apiKey, true);
      return permissions;
    } catch (error) {
      logCacheOperation('get', apiKey, false, error instanceof Error ? error.message : 'Unknown error');
      return null;
    }
  }

  async setPermissions(apiKey: string, permissions: Permission[]): Promise<void> {
    if (!this.kv) {
      throw new Error('Cache not initialized');
    }

    try {
      const value = JSON.stringify(permissions);
      await this.kv.put(apiKey, new TextEncoder().encode(value));
      logCacheOperation('set', apiKey, true);
    } catch (error) {
      logCacheOperation('set', apiKey, false, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  async deletePermissions(apiKey: string): Promise<void> {
    if (!this.kv) {
      throw new Error('Cache not initialized');
    }

    try {
      await this.kv.delete(apiKey);
      logCacheOperation('delete', apiKey, true);
    } catch (error) {
      logCacheOperation('delete', apiKey, false, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  async updatePermissions(apiKey: string, permissions: Permission[]): Promise<void> {
    if (!this.kv) {
      throw new Error('Cache not initialized');
    }

    try {
      const value = JSON.stringify(permissions);
      await this.kv.put(apiKey, new TextEncoder().encode(value));
      logCacheOperation('update', apiKey, true);
    } catch (error) {
      logCacheOperation('update', apiKey, false, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      if (!this.connection) {
        return false;
      }
      
      // Try to perform a simple operation
      if (this.kv) {
        await this.kv.get('health_check');
      }
      
      return true;
    } catch (error) {
      logError(error as Error, { context: 'Cache health check failed' });
      return false;
    }
  }

  async close(): Promise<void> {
    if (this.connection) {
      await this.connection.close();
    }
  }
} 