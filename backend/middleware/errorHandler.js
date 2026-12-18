const { validationResult } = require('express-validator');

class AppError extends Error {
  constructor(message, statusCode = 400, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg || 'Validation failed.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg }))
    });
  }
  return next();
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || (err.code === 'ER_DUP_ENTRY' ? 409 : 500);
  let message = err.message || 'Internal server error';

  // Map common MySQL errors to clean user-facing messages
  if (err.code === 'ER_DUP_ENTRY') {
    message = 'Duplicate record detected. A conflicting entry already exists.';
  } else if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_NO_REFERENCED_ROW_2') {
    message = 'Operation violates referential integrity constraints.';
  } else if (err.sqlState === '45000') {
    // Custom SIGNAL SQLSTATE '45000' from stored procedures / triggers
    return res.status(400).json({
      success: false,
      message: err.sqlMessage || err.message
    });
  }

  if (process.env.NODE_ENV !== 'production' && statusCode >= 500) {
    console.error('[API Error]', err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {})
  });
}

module.exports = {
  AppError,
  validateRequest,
  notFoundHandler,
  errorHandler
};
