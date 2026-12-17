/**
 * Standardized API response helpers.
 */

export const sendSuccess = (res, data, statusCode = 200, message = 'Success') => {
  res.status(statusCode).json({ success: true, message, data });
};

export const sendError = (res, message, statusCode = 500, errors = null) => {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  res.status(statusCode).json(body);
};

export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
