import { connect, NatsConnection } from 'nats';
import { 
  GrantRequest, 
  GrantResponse, 
  RevokeRequest, 
  RevokeResponse, 
  CheckRequest, 
  CheckResponse, 
  ListRequest, 
  ListResponse, 
  ErrorResponse, 
  NATS_TOPICS 
} from '../types';

export class PermissionsClient {
  private connection: NatsConnection | null = null;

  async connect(): Promise<void> {
    const natsUrl = process.env.NATS_URL || 'nats://localhost:4222';
    this.connection = await connect({ servers: natsUrl });
  }

  async grantPermission(apiKey: string, module: string, action: string): Promise<GrantResponse> {
    if (!this.connection) {
      throw new Error('Client not connected');
    }

    const request: GrantRequest = { apiKey, module, action };
    const response = await this.connection.request(NATS_TOPICS.GRANT, JSON.stringify(request));
    const data = JSON.parse(new TextDecoder().decode(response.data));
    
    if ('error' in data) {
      throw new Error(`Grant permission failed: ${(data as ErrorResponse).error.message}`);
    }
    
    return data as GrantResponse;
  }

  async revokePermission(apiKey: string, module: string, action: string): Promise<RevokeResponse> {
    if (!this.connection) {
      throw new Error('Client not connected');
    }

    const request: RevokeRequest = { apiKey, module, action };
    const response = await this.connection.request(NATS_TOPICS.REVOKE, JSON.stringify(request));
    const data = JSON.parse(new TextDecoder().decode(response.data));
    
    if ('error' in data) {
      throw new Error(`Revoke permission failed: ${(data as ErrorResponse).error.message}`);
    }
    
    return data as RevokeResponse;
  }

  async checkPermission(apiKey: string, module: string, action: string): Promise<boolean> {
    if (!this.connection) {
      throw new Error('Client not connected');
    }

    const request: CheckRequest = { apiKey, module, action };
    const response = await this.connection.request(NATS_TOPICS.CHECK, JSON.stringify(request));
    const data = JSON.parse(new TextDecoder().decode(response.data));
    
    if ('error' in data) {
      throw new Error(`Check permission failed: ${(data as ErrorResponse).error.message}`);
    }
    
    return (data as CheckResponse).allowed;
  }

  async listPermissions(apiKey: string): Promise<{ module: string; action: string }[]> {
    if (!this.connection) {
      throw new Error('Client not connected');
    }

    const request: ListRequest = { apiKey };
    const response = await this.connection.request(NATS_TOPICS.LIST, JSON.stringify(request));
    const data = JSON.parse(new TextDecoder().decode(response.data));
    
    if ('error' in data) {
      throw new Error(`List permissions failed: ${(data as ErrorResponse).error.message}`);
    }
    
    return (data as ListResponse).permissions;
  }

  async close(): Promise<void> {
    if (this.connection) {
      await this.connection.close();
    }
  }
}

// Export types for use in other modules
export * from '../types'; 