import { VALIDATION_SCHEMAS, ErrorCode } from '../types';

export class ValidationError extends Error {
  constructor(public code: ErrorCode, message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateApiKey(apiKey: string): void {
  if (!apiKey || typeof apiKey !== 'string') {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'API key is required and must be a string');
  }
  
  if (!VALIDATION_SCHEMAS.API_KEY.test(apiKey)) {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'API key contains invalid characters');
  }
}

export function validateModule(module: string): void {
  if (!module || typeof module !== 'string') {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'Module is required and must be a string');
  }
  
  if (!VALIDATION_SCHEMAS.MODULE.test(module)) {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'Module contains invalid characters');
  }
}

export function validateAction(action: string): void {
  if (!action || typeof action !== 'string') {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'Action is required and must be a string');
  }
  
  if (!VALIDATION_SCHEMAS.ACTION.test(action)) {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'Action contains invalid characters');
  }
}

export function validateGrantRequest(data: unknown): void {
  if (!data || typeof data !== 'object') {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'Request data must be an object');
  }
  
  const request = data as Record<string, unknown>;
  
  if (!request.apiKey) {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'apiKey is required');
  }
  
  if (!request.module) {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'module is required');
  }
  
  if (!request.action) {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'action is required');
  }
  
  validateApiKey(request.apiKey as string);
  validateModule(request.module as string);
  validateAction(request.action as string);
}

export function validateCheckRequest(data: unknown): void {
  if (!data || typeof data !== 'object') {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'Request data must be an object');
  }
  
  const request = data as Record<string, unknown>;
  
  if (!request.apiKey) {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'apiKey is required');
  }
  
  if (!request.module) {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'module is required');
  }
  
  if (!request.action) {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'action is required');
  }
  
  validateApiKey(request.apiKey as string);
  validateModule(request.module as string);
  validateAction(request.action as string);
}

export function validateListRequest(data: unknown): void {
  if (!data || typeof data !== 'object') {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'Request data must be an object');
  }
  
  const request = data as Record<string, unknown>;
  
  if (!request.apiKey) {
    throw new ValidationError(ErrorCode.INVALID_PAYLOAD, 'apiKey is required');
  }
  
  validateApiKey(request.apiKey as string);
} 