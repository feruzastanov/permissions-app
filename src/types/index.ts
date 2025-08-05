// Error codes enum
export enum ErrorCode {
  API_KEY_NOT_FOUND = 'apiKey_not_found',
  DB_ERROR = 'db_error',
  CACHE_ERROR = 'cache_error',
  INVALID_PAYLOAD = 'invalid_payload',
  NATS_ERROR = 'nats_error',
  UNKNOWN_ERROR = 'unknown_error'
}

// Permission interface
export interface Permission {
  module: string;
  action: string;
}

// Request/Response interfaces for each operation
export interface GrantRequest {
  apiKey: string;
  module: string;
  action: string;
}

export interface GrantResponse {
  status: 'ok';
}

export interface RevokeRequest {
  apiKey: string;
  module: string;
  action: string;
}

export interface RevokeResponse {
  status: 'ok';
}

export interface CheckRequest {
  apiKey: string;
  module: string;
  action: string;
}

export interface CheckResponse {
  allowed: boolean;
}

export interface ListRequest {
  apiKey: string;
}

export interface ListResponse {
  permissions: Permission[];
}

// Error response interface
export interface ErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
  };
}

// Union type for all possible responses
export type PermissionResponse = 
  | GrantResponse 
  | RevokeResponse 
  | CheckResponse 
  | ListResponse 
  | ErrorResponse;

// Database permission record
export interface PermissionRecord {
  id: number;
  api_key: string;
  module: string;
  action: string;
  created_at: Date;
  updated_at: Date;
}

// NATS topics
export const NATS_TOPICS = {
  GRANT: 'permissions.grant',
  REVOKE: 'permissions.revoke',
  CHECK: 'permissions.check',
  LIST: 'permissions.list'
} as const;

// Cache configuration
export const CACHE_CONFIG = {
  BUCKET_NAME: 'permissions_cache',
  TTL: 3600 // 1 hour in seconds
} as const;

// Validation schemas
export const VALIDATION_SCHEMAS = {
  API_KEY: /^[a-zA-Z0-9\-_]+$/,
  MODULE: /^[a-zA-Z0-9_]+$/,
  ACTION: /^[a-zA-Z0-9_]+$/
} as const; 