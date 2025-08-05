import { connect, NatsConnection, RequestOptions } from 'nats';
import { PermissionsService } from '../services/permissions';
import { 
  NATS_TOPICS, 
  GrantRequest, 
  GrantResponse, 
  RevokeRequest, 
  RevokeResponse, 
  CheckRequest, 
  CheckResponse, 
  ListRequest, 
  ListResponse, 
  ErrorResponse, 
  ErrorCode 
} from '../types';
import { 
  validateGrantRequest, 
  validateCheckRequest, 
  validateListRequest, 
  ValidationError 
} from '../utils/validation';
import { logRequest, logResponse, logError, logValidationError } from '../utils/logger';

export class NatsHandler {
  private connection: NatsConnection | null = null;
  private permissionsService: PermissionsService;
  private isInitialized: boolean = false;

  constructor(permissionsService: PermissionsService) {
    this.permissionsService = permissionsService;
  }

  async initialize(): Promise<void> {
    try {
      const natsUrl = process.env.NATS_URL || 'nats://localhost:4222';
      console.log(`🔗 Connecting to NATS at ${natsUrl}...`);
      
      this.connection = await connect({ 
        servers: natsUrl,
        timeout: 5000, // 5 second timeout
        reconnect: true,
        maxReconnectAttempts: 3
      });
      
      console.log('✅ NATS connection established');
      
      // Subscribe to all topics
      await this.subscribeToTopics();
      this.isInitialized = true;
      
    } catch (error) {
      console.log('⚠️  NATS connection failed - service will start but RPC operations will fail');
      logError(error as Error, { context: 'NATS connection failed' });
      // Don't throw - allow service to start without NATS
    }
  }

  private async subscribeToTopics(): Promise<void> {
    if (!this.connection) {
      throw new Error('NATS connection not initialized');
    }

    console.log('📡 Subscribing to NATS topics...');

    // Subscribe to grant topic
    const grantSubscription = this.connection.subscribe(NATS_TOPICS.GRANT);
    console.log(`✅ Subscribed to ${NATS_TOPICS.GRANT}`);
    for await (const msg of grantSubscription) {
      await this.handleGrantRequest(msg);
    }

    // Subscribe to revoke topic
    const revokeSubscription = this.connection.subscribe(NATS_TOPICS.REVOKE);
    console.log(`✅ Subscribed to ${NATS_TOPICS.REVOKE}`);
    for await (const msg of revokeSubscription) {
      await this.handleRevokeRequest(msg);
    }

    // Subscribe to check topic
    const checkSubscription = this.connection.subscribe(NATS_TOPICS.CHECK);
    console.log(`✅ Subscribed to ${NATS_TOPICS.CHECK}`);
    for await (const msg of checkSubscription) {
      await this.handleCheckRequest(msg);
    }

    // Subscribe to list topic
    const listSubscription = this.connection.subscribe(NATS_TOPICS.LIST);
    console.log(`✅ Subscribed to ${NATS_TOPICS.LIST}`);
    for await (const msg of listSubscription) {
      await this.handleListRequest(msg);
    }
  }

  private async handleGrantRequest(msg: any): Promise<void> {
    try {
      const data = JSON.parse(new TextDecoder().decode(msg.data)) as GrantRequest;
      logRequest(NATS_TOPICS.GRANT, data);

      // Validate request
      validateGrantRequest(data);

      // Grant permission
      await this.permissionsService.grantPermission(data.apiKey, data.module, data.action);

      const response: GrantResponse = { status: 'ok' };
      logResponse(NATS_TOPICS.GRANT, response);
      msg.respond(JSON.stringify(response));
    } catch (error) {
      const errorResponse = this.createErrorResponse(error);
      logResponse(NATS_TOPICS.GRANT, errorResponse);
      msg.respond(JSON.stringify(errorResponse));
    }
  }

  private async handleRevokeRequest(msg: any): Promise<void> {
    try {
      const data = JSON.parse(new TextDecoder().decode(msg.data)) as RevokeRequest;
      logRequest(NATS_TOPICS.REVOKE, data);

      // Validate request (same as grant)
      validateGrantRequest(data);

      // Revoke permission
      await this.permissionsService.revokePermission(data.apiKey, data.module, data.action);

      const response: RevokeResponse = { status: 'ok' };
      logResponse(NATS_TOPICS.REVOKE, response);
      msg.respond(JSON.stringify(response));
    } catch (error) {
      const errorResponse = this.createErrorResponse(error);
      logResponse(NATS_TOPICS.REVOKE, errorResponse);
      msg.respond(JSON.stringify(errorResponse));
    }
  }

  private async handleCheckRequest(msg: any): Promise<void> {
    try {
      const data = JSON.parse(new TextDecoder().decode(msg.data)) as CheckRequest;
      logRequest(NATS_TOPICS.CHECK, data);

      // Validate request
      validateCheckRequest(data);

      // Check permission
      const allowed = await this.permissionsService.checkPermission(data.apiKey, data.module, data.action);

      const response: CheckResponse = { allowed };
      logResponse(NATS_TOPICS.CHECK, response);
      msg.respond(JSON.stringify(response));
    } catch (error) {
      const errorResponse = this.createErrorResponse(error);
      logResponse(NATS_TOPICS.CHECK, errorResponse);
      msg.respond(JSON.stringify(errorResponse));
    }
  }

  private async handleListRequest(msg: any): Promise<void> {
    try {
      const data = JSON.parse(new TextDecoder().decode(msg.data)) as ListRequest;
      logRequest(NATS_TOPICS.LIST, data);

      // Validate request
      validateListRequest(data);

      // List permissions
      const permissions = await this.permissionsService.listPermissions(data.apiKey);

      const response: ListResponse = { permissions };
      logResponse(NATS_TOPICS.LIST, response);
      msg.respond(JSON.stringify(response));
    } catch (error) {
      const errorResponse = this.createErrorResponse(error);
      logResponse(NATS_TOPICS.LIST, errorResponse);
      msg.respond(JSON.stringify(errorResponse));
    }
  }

  private createErrorResponse(error: unknown): ErrorResponse {
    if (error instanceof ValidationError) {
      logValidationError(error.code, error.message);
      return {
        error: {
          code: error.code,
          message: error.message
        }
      };
    }

    if (error instanceof Error) {
      logError(error);
      
      // Map common errors to error codes
      if (error.message.includes('Permission not found')) {
        return {
          error: {
            code: ErrorCode.API_KEY_NOT_FOUND,
            message: 'Permission not found'
          }
        };
      }
      
      if (error.message.includes('database') || error.message.includes('DB')) {
        return {
          error: {
            code: ErrorCode.DB_ERROR,
            message: 'Database operation failed'
          }
        };
      }
      
      if (error.message.includes('cache') || error.message.includes('NATS')) {
        return {
          error: {
            code: ErrorCode.CACHE_ERROR,
            message: 'Cache operation failed'
          }
        };
      }
    }

    return {
      error: {
        code: ErrorCode.UNKNOWN_ERROR,
        message: 'An unexpected error occurred'
      }
    };
  }

  async close(): Promise<void> {
    if (this.connection) {
      await this.connection.close();
    }
  }

  isReady(): boolean {
    return this.isInitialized && this.connection !== null;
  }
} 