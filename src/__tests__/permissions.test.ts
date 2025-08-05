import { DatabaseService } from '../services/database';
import { CacheService } from '../services/cache';
import { PermissionsService } from '../services/permissions';

// Mock the external dependencies
jest.mock('../services/database');
jest.mock('../services/cache');

describe('PermissionsService', () => {
  let permissionsService: PermissionsService;
  let mockDb: jest.Mocked<DatabaseService>;
  let mockCache: jest.Mocked<CacheService>;

  beforeEach(() => {
    mockDb = new DatabaseService() as jest.Mocked<DatabaseService>;
    mockCache = new CacheService() as jest.Mocked<CacheService>;
    permissionsService = new PermissionsService(mockDb, mockCache);
  });

  describe('grantPermission', () => {
    it('should grant permission and update cache', async () => {
      const apiKey = 'test-key';
      const module = 'users';
      const action = 'read';

      mockDb.grantPermission.mockResolvedValue();
      mockDb.listPermissions.mockResolvedValue([
        { module: 'users', action: 'read' }
      ]);
      mockCache.updatePermissions.mockResolvedValue();

      await permissionsService.grantPermission(apiKey, module, action);

      expect(mockDb.grantPermission).toHaveBeenCalledWith(apiKey, module, action);
      expect(mockDb.listPermissions).toHaveBeenCalledWith(apiKey);
      expect(mockCache.updatePermissions).toHaveBeenCalledWith(apiKey, [
        { module: 'users', action: 'read' }
      ]);
    });
  });

  describe('checkPermission', () => {
    it('should return true when permission exists in cache', async () => {
      const apiKey = 'test-key';
      const module = 'users';
      const action = 'read';

      mockCache.getPermissions.mockResolvedValue([
        { module: 'users', action: 'read' }
      ]);

      const result = await permissionsService.checkPermission(apiKey, module, action);

      expect(result).toBe(true);
      expect(mockCache.getPermissions).toHaveBeenCalledWith(apiKey);
    });

    it('should fetch from database and cache when not in cache', async () => {
      const apiKey = 'test-key';
      const module = 'users';
      const action = 'read';

      mockCache.getPermissions.mockResolvedValue(null);
      mockDb.listPermissions.mockResolvedValue([
        { module: 'users', action: 'read' }
      ]);
      mockCache.setPermissions.mockResolvedValue();

      const result = await permissionsService.checkPermission(apiKey, module, action);

      expect(result).toBe(true);
      expect(mockDb.listPermissions).toHaveBeenCalledWith(apiKey);
      expect(mockCache.setPermissions).toHaveBeenCalledWith(apiKey, [
        { module: 'users', action: 'read' }
      ]);
    });
  });

  describe('listPermissions', () => {
    it('should return permissions from cache when available', async () => {
      const apiKey = 'test-key';
      const expectedPermissions = [
        { module: 'users', action: 'read' },
        { module: 'users', action: 'write' }
      ];

      mockCache.getPermissions.mockResolvedValue(expectedPermissions);

      const result = await permissionsService.listPermissions(apiKey);

      expect(result).toEqual(expectedPermissions);
      expect(mockCache.getPermissions).toHaveBeenCalledWith(apiKey);
    });

    it('should fetch from database and cache when not in cache', async () => {
      const apiKey = 'test-key';
      const expectedPermissions = [
        { module: 'users', action: 'read' }
      ];

      mockCache.getPermissions.mockResolvedValue(null);
      mockDb.listPermissions.mockResolvedValue(expectedPermissions);
      mockCache.setPermissions.mockResolvedValue();

      const result = await permissionsService.listPermissions(apiKey);

      expect(result).toEqual(expectedPermissions);
      expect(mockDb.listPermissions).toHaveBeenCalledWith(apiKey);
      expect(mockCache.setPermissions).toHaveBeenCalledWith(apiKey, expectedPermissions);
    });
  });
}); 