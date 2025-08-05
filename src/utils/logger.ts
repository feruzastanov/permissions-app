import * as winston from 'winston';
import { ErrorCode } from '../types';

// Custom log levels
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

// Custom colors for log levels
const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  debug: 'blue',
};

winston.addColors(logColors);

// Create logger instance
export const logger = winston.createLogger({
  levels: logLevels,
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'permissions-service' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

// Log entry for requests
export function logRequest(topic: string, data: unknown): void {
  logger.info('Request received', {
    topic,
    data,
    timestamp: new Date().toISOString(),
  });
}

// Log entry for responses
export function logResponse(topic: string, response: unknown): void {
  logger.info('Response sent', {
    topic,
    response,
    timestamp: new Date().toISOString(),
  });
}

// Log entry for cache operations
export function logCacheOperation(operation: string, key: string, success: boolean, error?: string): void {
  logger.info('Cache operation', {
    operation,
    key,
    success,
    error,
    timestamp: new Date().toISOString(),
  });
}

// Log entry for database operations
export function logDatabaseOperation(operation: string, query: string, success: boolean, error?: string): void {
  logger.info('Database operation', {
    operation,
    query,
    success,
    error,
    timestamp: new Date().toISOString(),
  });
}

// Log entry for errors
export function logError(error: Error, context?: Record<string, unknown>): void {
  logger.error('Error occurred', {
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
    },
    context,
    timestamp: new Date().toISOString(),
  });
}

// Log entry for validation errors
export function logValidationError(code: ErrorCode, message: string, data?: unknown): void {
  logger.warn('Validation error', {
    code,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
}

// Log entry for service startup
export function logServiceStartup(port: number, natsUrl: string): void {
  logger.info('Service started', {
    port,
    natsUrl,
    timestamp: new Date().toISOString(),
  });
}

// Log entry for service shutdown
export function logServiceShutdown(): void {
  logger.info('Service shutting down', {
    timestamp: new Date().toISOString(),
  });
} 