const jwt = require('jsonwebtoken');

class HttpError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function requireAdmin(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return next(new HttpError(401, 'Authentication required. Please sign in as Admin.'));
  }
  try {
    const secret = process.env.JWT_SECRET || 'dev_jwt_secret_change_me';
    const decoded = jwt.verify(token, secret);
    if (!decoded || decoded.role !== 'ADMIN') {
      return next(new HttpError(403, 'Access denied. Single Admin role required.'));
    }
    req.admin = decoded;
    return next();
  } catch (err) {
    return next(new HttpError(401, 'Invalid or expired authentication token.'));
  }
}

function optionalAdmin(req, res, next) {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const secret = process.env.JWT_SECRET || 'dev_jwt_secret_change_me';
    const decoded = jwt.verify(token, secret);
    if (decoded && decoded.role === 'ADMIN') {
      req.admin = decoded;
    }
  } catch {
    // Ignore invalid optional token for public requests
  }
  return next();
}

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const formatted = parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new HttpError(400, 'Validation error', formatted));
    }
    req[source] = parsed.data;
    return next();
  };
}

function notFoundHandler(req, res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function createErrorHandler(logger) {
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const isServerError = statusCode >= 500;
    if (isServerError && logger) {
      logger.error(err.message, {
        path: req.originalUrl,
        method: req.method,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
      });
    }
    res.status(statusCode).json({
      success: false,
      message: isServerError && process.env.NODE_ENV === 'production'
        ? 'An internal server error occurred.'
        : err.message,
      details: err.details || undefined,
    });
  };
}

module.exports = {
  HttpError,
  asyncHandler,
  requireAdmin,
  optionalAdmin,
  validate,
  notFoundHandler,
  createErrorHandler,
};
