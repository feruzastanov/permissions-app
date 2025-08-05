import { DatabaseService } from './database';
import { CacheService } from './cache';
import { Permission, ErrorCode } from '../types';
import { logError } from '../utils/logger';

export class PermissionsService {
  private db: DatabaseService;
  private cache: CacheService;

  constructor(db: DatabaseService, cache: CacheService) {
    this.db = db;
    this.cache = cache;
  }

  async grantPermission(apiKey: string, module: string, action: string): Promise<void> {
    try {
      // Grant permission in database
      await this.db.grantPermission(apiKey, module, action);
      
      // Update cache
      await this.updateCacheForApiKey(apiKey);
    } catch (error) {
      logError(error as Error, { 
        context: 'grantPermission', 
        apiKey, 
        module, 
        action 
      });
      throw error;
    }
  }

  async revokePermission(apiKey: string, module: string, action: string): Promise<void> {
    try {
      // Revoke permission in database
      await this.db.revokePermission(apiKey, module, action);
      
      // Update cache
      await this.updateCacheForApiKey(apiKey);
    } catch (error) {
      logError(error as Error, { 
        context: 'revokePermission', 
        apiKey, 
        module, 
        action 
      });
      throw error;
    }
  }

  async checkPermission(apiKey: string, module: string, action: string): Promise<boolean> {
    try {
      // Try to get from cache first
      const cachedPermissions = await this.cache.getPermissions(apiKey);
      
      if (cachedPermissions) {
        return cachedPermissions.some(p => p.module === module && p.action === action);
      }
      
      // If not in cache, get from database and cache it
      const permissions = await this.db.listPermissions(apiKey);
      await this.cache.setPermissions(apiKey, permissions);
      
      return permissions.some(p => p.module === module && p.action === action);
    } catch (error) {
      logError(error as Error, { 
        context: 'checkPermission', 
        apiKey, 
        module, 
        action 
      });
      throw error;
    }
  }

  async listPermissions(apiKey: string): Promise<Permission[]> {
    try {
      // Try to get from cache first
      const cachedPermissions = await this.cache.getPermissions(apiKey);
      
      if (cachedPermissions) {
        return cachedPermissions;
      }
      
      // If not in cache, get from database and cache it
      const permissions = await this.db.listPermissions(apiKey);
      await this.cache.setPermissions(apiKey, permissions);
      
      return permissions;
    } catch (error) {
      logError(error as Error, { 
        context: 'listPermissions', 
        apiKey 
      });
      throw error;
    }
  }

  private async updateCacheForApiKey(apiKey: string): Promise<void> {
    try {
      // Get fresh permissions from database
      const permissions = await this.db.listPermissions(apiKey);
      
      if (permissions.length === 0) {
        // If no permissions, delete from cache
        await this.cache.deletePermissions(apiKey);
      } else {
        // Update cache with fresh permissions
        await this.cache.updatePermissions(apiKey, permissions);
      }
    } catch (error) {
      logError(error as Error, { 
        context: 'updateCacheForApiKey', 
        apiKey 
      });
      // Don't throw here to avoid breaking the main operation
    }
  }

  async healthCheck(): Promise<{ db: boolean; cache: boolean }> {
    const dbHealth = await this.db.healthCheck();
    const cacheHealth = await this.cache.healthCheck();
    
    return {
      db: dbHealth,
      cache: cacheHealth
    };
  }
} 