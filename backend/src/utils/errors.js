/**
 * Custom Error Classes
 * Provides structured error handling with appropriate HTTP status codes
 */

export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message, details = {}) {
    super(message, 400, 'VALIDATION_ERROR');
    this.details = details;
  }
}

export class AuthenticationError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401, 'AUTH_REQUIRED');
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends AppError {
  constructor(message) {
    super(message, 409, 'CONFLICT_ERROR');
  }
}

export class PaymentError extends AppError {
  constructor(message, gatewayError = null) {
    super(message, 402, 'PAYMENT_ERROR');
    this.gatewayError = gatewayError;
  }
}

export class InsufficientBalanceError extends AppError {
  constructor(required, available) {
    super('Insufficient wallet balance', 400, 'INSUFFICIENT_BALANCE');
    this.required = required;
    this.available = available;
  }
}

export class GameNotAvailableError extends AppError {
  constructor(state) {
    super(`Game not available in your state (${state})`, 403, 'GAME_NOT_AVAILABLE');
  }
}

export class KYCRequiredError extends AppError {
  constructor() {
    super('KYC verification required', 403, 'KYC_REQUIRED');
  }
}

export class AgeRestrictionError extends AppError {
  constructor() {
    super('You must be 18+ to use this platform', 403, 'AGE_RESTRICTION');
  }
}

export class SpendingLimitExceededError extends AppError {
  constructor(limitType, limit, spent) {
    super(`${limitType} spending limit exceeded`, 400, 'SPENDING_LIMIT_EXCEEDED');
    this.limitType = limitType;
    this.limit = limit;
    this.spent = spent;
  }
}

export class GameClosedError extends AppError {
  constructor() {
    super('Ticket sales are closed for this draw', 400, 'GAME_CLOSED');
  }
}

