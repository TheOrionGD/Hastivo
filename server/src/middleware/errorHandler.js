import crypto from 'crypto';

/**
 * Attach correlation ID to every request and response.
 */
export function requestCorrelationMiddleware(req, res, next) {
  const correlationId = req.headers['x-request-id'] || crypto.randomUUID();
  req.correlationId = String(correlationId);
  res.setHeader('x-request-id', req.correlationId);
  next();
}

/**
 * Centralized Express error handler with sensitive detail redaction in production.
 */
export function centralizedErrorHandler(err, req, res, _next) {
  const status = err?.status || err?.statusCode || 500;
  const isProd = process.env.NODE_ENV === 'production';
  console.error(`[API-ERROR] [${req.correlationId || 'no-id'}] ${req.method} ${req.originalUrl}:`, err?.message || err);

  return res.status(status).json({
    success: false,
    correlationId: req.correlationId || null,
    message: isProd && status >= 500 ? 'Internal server error' : err?.message || 'Request failed',
  });
}
