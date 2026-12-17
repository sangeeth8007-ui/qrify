import { logger } from '../utils/logger.js';

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    logger.error(err);
  } else {
    logger.warn(`${statusCode} ${req.method} ${req.originalUrl}: ${err.message}`);
  }

  const message =
    err.isOperational
      ? err.message
      : process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred'
        : err.message;

  res.status(statusCode).json({ success: false, message });
};
