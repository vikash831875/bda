import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protect middleware - verifies JWT token and sets req.user
 * Supports both access tokens in cookies and Authorization header
 */
export const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.token;
    
    // Fallback to Authorization header (Bearer token)
    if (!token && req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route',
        code: 'NO_TOKEN',
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user still exists and is active
    const user = await User.findById(decoded.id).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or account deactivated',
        code: 'USER_NOT_FOUND',
      });
    }

    // Check if token has expired
    const tokenIssuedAt = new Date(decoded.iat * 1000);
    if (user.lastTokenRefresh && user.lastTokenRefresh > tokenIssuedAt) {
      return res.status(401).json({
        success: false,
        message: 'Token has been revoked',
        code: 'TOKEN_REVOKED',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired',
        code: 'TOKEN_EXPIRED',
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
        code: 'INVALID_TOKEN',
      });
    }
    res.status(401).json({
      success: false,
      message: 'Authentication failed',
      code: 'AUTH_FAILED',
    });
  }
};

/**
 * Role-based authorization middleware
 * Restricts access to specific roles
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
        code: 'NOT_AUTHENTICATED',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `This route is restricted to: ${roles.join(', ')}`,
        code: 'INSUFFICIENT_PERMISSION',
      });
    }
    next();
  };
};

/**
 * Admin-only access middleware
 */
export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'This action is restricted to administrators only',
      code: 'ADMIN_ONLY',
    });
  }
  next();
};

/**
 * Manager or Admin access
 */
export const managerOrAdmin = (req, res, next) => {
  if (!['manager', 'admin'].includes(req.user?.role)) {
    return res.status(403).json({
      success: false,
      message: 'This action requires manager or admin privileges',
      code: 'INSUFFICIENT_PERMISSION',
    });
  }
  next();
};

/**
 * Verify refresh token
 */
export const verifyRefreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token missing',
        code: 'NO_REFRESH_TOKEN',
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user || !user.isActive || user.refreshToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
        code: 'INVALID_REFRESH_TOKEN',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Refresh token verification failed',
      code: 'REFRESH_TOKEN_FAILED',
    });
  }
};
