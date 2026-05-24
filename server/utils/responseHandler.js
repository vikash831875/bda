/**
 * Standardized API Response Utility
 * Ensures consistent response format across all endpoints
 */

/**
 * Success Response
 */
export const sendSuccess = (res, {
  data = null,
  message = 'Request successful',
  code = 'SUCCESS',
  statusCode = 200,
  pagination = null,
  meta = null,
} = {}) => {
  const response = {
    success: true,
    message,
    code,
    data,
    ...(pagination && { pagination }),
    ...(meta && { meta }),
    timestamp: new Date().toISOString(),
  };

  return res.status(statusCode).json(response);
};

/**
 * Error Response
 */
export const sendError = (res, {
  message = 'An error occurred',
  code = 'ERROR',
  statusCode = 400,
  details = null,
  errors = null,
} = {}) => {
  const response = {
    success: false,
    message,
    code,
    ...(details && { details }),
    ...(errors && { errors }),
    timestamp: new Date().toISOString(),
  };

  return res.status(statusCode).json(response);
};

/**
 * Paginated Response
 */
export const sendPaginatedSuccess = (res, {
  data,
  total,
  page,
  limit,
  message = 'Data retrieved successfully',
  code = 'SUCCESS',
} = {}) => {
  const pages = Math.ceil(total / limit);
  
  return sendSuccess(res, {
    data,
    message,
    code,
    pagination: {
      page,
      limit,
      total,
      pages,
      hasNextPage: page < pages,
      hasPrevPage: page > 1,
    },
  });
};

/**
 * Created Response
 */
export const sendCreated = (res, {
  data,
  message = 'Resource created successfully',
  code = 'CREATED',
} = {}) => {
  return sendSuccess(res, {
    data,
    message,
    code,
    statusCode: 201,
  });
};

/**
 * No Content Response
 */
export const sendNoContent = (res) => {
  return res.status(204).send();
};

/**
 * Unauthorized Response
 */
export const sendUnauthorized = (res, {
  message = 'Unauthorized',
  code = 'UNAUTHORIZED',
  details = null,
} = {}) => {
  return sendError(res, {
    message,
    code,
    statusCode: 401,
    details,
  });
};

/**
 * Forbidden Response
 */
export const sendForbidden = (res, {
  message = 'Forbidden',
  code = 'FORBIDDEN',
  details = null,
} = {}) => {
  return sendError(res, {
    message,
    code,
    statusCode: 403,
    details,
  });
};

/**
 * Not Found Response
 */
export const sendNotFound = (res, {
  message = 'Resource not found',
  code = 'NOT_FOUND',
  resource = 'Resource',
} = {}) => {
  return sendError(res, {
    message: `${resource} not found`,
    code,
    statusCode: 404,
  });
};

/**
 * Bad Request Response
 */
export const sendBadRequest = (res, {
  message = 'Bad request',
  code = 'BAD_REQUEST',
  errors = null,
} = {}) => {
  return sendError(res, {
    message,
    code,
    statusCode: 400,
    errors,
  });
};

/**
 * Conflict Response (Duplicate)
 */
export const sendConflict = (res, {
  message = 'Resource already exists',
  code = 'CONFLICT',
  field = null,
} = {}) => {
  return sendError(res, {
    message,
    code,
    statusCode: 409,
    details: field ? `${field} already exists` : undefined,
  });
};

/**
 * Server Error Response
 */
export const sendServerError = (res, {
  message = 'Internal server error',
  code = 'INTERNAL_SERVER_ERROR',
  details = null,
} = {}) => {
  return sendError(res, {
    message,
    code,
    statusCode: 500,
    details,
  });
};

/**
 * Rate Limit Response
 */
export const sendRateLimitError = (res, {
  message = 'Too many requests',
  code = 'RATE_LIMIT_EXCEEDED',
  retryAfter = null,
} = {}) => {
  const response = {
    success: false,
    message,
    code,
    ...(retryAfter && { retryAfter }),
    timestamp: new Date().toISOString(),
  };

  res.set('Retry-After', retryAfter || 60);
  return res.status(429).json(response);
};
