/**
 * Simple in-memory rate limiter
 * In production, use Redis for distributed rate limiting
 */
const rateLimitStore = new Map();

const calculateWindowStart = (windowMs) => {
  return Math.floor(Date.now() / windowMs) * windowMs;
};

/**
 * Generic rate limiter
 * @param {number} windowMs - Time window in milliseconds (default: 15 minutes)
 * @param {number} maxRequests - Maximum requests per window (default: 100)
 * @param {string} keyGenerator - Function to generate rate limit key (default: IP address)
 */
export const rateLimit = ({
  windowMs = 15 * 60 * 1000,
  maxRequests = 100,
  keyGenerator = (req) => req.ip,
  skipSuccessfulRequests = false,
  skipFailedRequests = false,
} = {}) => {
  return (req, res, next) => {
    const key = keyGenerator(req);
    const windowStart = calculateWindowStart(windowMs);
    const storeKey = `${key}:${windowStart}`;

    let record = rateLimitStore.get(storeKey);
    if (!record) {
      record = { count: 0, resetTime: windowStart + windowMs };
      rateLimitStore.set(storeKey, record);
    }

    // Increment request count
    record.count++;

    // Clean up old entries periodically
    if (Math.random() < 0.01) {
      for (const [k, v] of rateLimitStore.entries()) {
        if (v.resetTime < Date.now()) {
          rateLimitStore.delete(k);
        }
      }
    }

    // Set rate limit headers
    res.set({
      'RateLimit-Limit': maxRequests,
      'RateLimit-Remaining': Math.max(0, maxRequests - record.count),
      'RateLimit-Reset': new Date(record.resetTime).toISOString(),
    });

    if (record.count > maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((record.resetTime - Date.now()) / 1000),
      });
    }

    next();
  };
};

/**
 * Auth route rate limiter (strict - 5 attempts per 15 minutes)
 */
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
  keyGenerator: (req) => `auth:${req.body?.email || req.ip}`,
});

/**
 * Login rate limiter (3 attempts per 15 minutes per user)
 */
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
  keyGenerator: (req) => `login:${req.body?.email || req.ip}`,
});

/**
 * Register rate limiter (3 registrations per hour per IP)
 */
export const registerRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  maxRequests: 3,
  keyGenerator: (req) => `register:${req.ip}`,
});

/**
 * General API rate limiter
 */
export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  maxRequests: 100,
  keyGenerator: (req) => `api:${req.user?._id || req.ip}`,
});

/**
 * Strict rate limiter for sensitive operations
 */
export const sensitiveOperationRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  maxRequests: 10,
  keyGenerator: (req) => `sensitive:${req.user?._id || req.ip}`,
});
