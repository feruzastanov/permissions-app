import { Pool, PoolClient } from 'pg';
import { PermissionRecord, Permission } from '../types';
import { logDatabaseOperation, logError } from '../utils/logger';

export class DatabaseService {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'permissions_db',
      user: process.env.DB_USER || 'permissions_user',
      password: process.env.DB_PASSWORD || 'permissions_pass',
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    // Handle pool errors
    this.pool.on('error', (err) => {
      logError(err, { context: 'Database pool error' });
    });
  }

  async grantPermission(apiKey: string, module: string, action: string): Promise<void> {
    const query = `
      INSERT INTO permissions (api_key, module, action)
      VALUES ($1, $2, $3)
      ON CONFLICT (api_key, module, action) DO NOTHING
    `;
    
    try {
      await this.pool.query(query, [apiKey, module, action]);
      logDatabaseOperation('grant', query, true);
    } catch (error) {
      logDatabaseOperation('grant', query, false, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  async revokePermission(apiKey: string, module: string, action: string): Promise<void> {
    const query = `
      DELETE FROM permissions 
      WHERE api_key = $1 AND module = $2 AND action = $3
    `;
    
    try {
      const result = await this.pool.query(query, [apiKey, module, action]);
      logDatabaseOperation('revoke', query, true);
      
      if (result.rowCount === 0) {
        throw new Error('Permission not found');
      }
    } catch (error) {
      logDatabaseOperation('revoke', query, false, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  async checkPermission(apiKey: string, module: string, action: string): Promise<boolean> {
    const query = `
      SELECT COUNT(*) as count
      FROM permissions 
      WHERE api_key = $1 AND module = $2 AND action = $3
    `;
    
    try {
      const result = await this.pool.query(query, [apiKey, module, action]);
      const hasPermission = parseInt(result.rows[0].count) > 0;
      logDatabaseOperation('check', query, true);
      return hasPermission;
    } catch (error) {
      logDatabaseOperation('check', query, false, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  async listPermissions(apiKey: string): Promise<Permission[]> {
    const query = `
      SELECT module, action
      FROM permissions 
      WHERE api_key = $1
      ORDER BY module, action
    `;
    
    try {
      const result = await this.pool.query(query, [apiKey]);
      const permissions: Permission[] = result.rows.map(row => ({
        module: row.module,
        action: row.action
      }));
      logDatabaseOperation('list', query, true);
      return permissions;
    } catch (error) {
      logDatabaseOperation('list', query, false, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  async getPermissionRecord(apiKey: string, module: string, action: string): Promise<PermissionRecord | null> {
    const query = `
      SELECT id, api_key, module, action, created_at, updated_at
      FROM permissions 
      WHERE api_key = $1 AND module = $2 AND action = $3
    `;
    
    try {
      const result = await this.pool.query(query, [apiKey, module, action]);
      logDatabaseOperation('get_record', query, true);
      return result.rows[0] || null;
    } catch (error) {
      logDatabaseOperation('get_record', query, false, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.pool.query('SELECT 1');
      return true;
    } catch (error) {
      logError(error as Error, { context: 'Database health check failed' });
      return false;
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
} 