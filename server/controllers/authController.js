import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendSuccess, sendError, sendCreated, sendUnauthorized, sendConflict } from '../utils/responseHandler.js';

const LOCKOUT_TIME = 30 * 60 * 1000; // 30 minutes
const MAX_LOGIN_ATTEMPTS = 5;

/**
 * Generate JWT token
 */
const generateToken = (id, expiresIn = '7d') => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn });
};

/**
 * Generate refresh token
 */
const generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '30d' });
};

/**
 * Set secure token cookies
 */
const setTokenCookies = (res, token, refreshToken) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  };

  res.cookie('token', token, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });
};

/**
 * Register a new user
 */
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if email exists
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return sendConflict(res, {
        message: 'Email already registered',
        code: 'EMAIL_EXISTS',
        field: 'email',
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'employee',
      isActive: true,
    });

    // Generate tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Save refresh token to database
    await User.findByIdAndUpdate(user._id, { refreshToken });

    // Set cookies
    setTokenCookies(res, token, refreshToken);

    return sendCreated(res, {
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      message: 'User registered successfully',
      code: 'USER_REGISTERED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return sendUnauthorized(res, {
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS',
      });
    }

    // Check if account is locked
    if (user.lockoutUntil && user.lockoutUntil > new Date()) {
      return sendUnauthorized(res, {
        message: 'Account temporarily locked. Try again later.',
        code: 'ACCOUNT_LOCKED',
        details: `Unlock time: ${user.lockoutUntil.toISOString()}`,
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return sendUnauthorized(res, {
        message: 'Account has been deactivated',
        code: 'ACCOUNT_INACTIVE',
      });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      // Increment login attempts
      const attempts = user.loginAttempts + 1;
      const updates = { loginAttempts: attempts };

      // Lock account if max attempts exceeded
      if (attempts >= MAX_LOGIN_ATTEMPTS) {
        updates.lockoutUntil = new Date(Date.now() + LOCKOUT_TIME);
      }

      await User.findByIdAndUpdate(user._id, updates);

      return sendUnauthorized(res, {
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS',
        details: `Login attempts: ${attempts}/${MAX_LOGIN_ATTEMPTS}`,
      });
    }

    // Reset login attempts and generate tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    await User.findByIdAndUpdate(user._id, {
      refreshToken,
      loginAttempts: 0,
      lockoutUntil: null,
      lastLogin: new Date(),
    });

    // Set cookies
    setTokenCookies(res, token, refreshToken);

    return sendSuccess(res, {
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      },
      message: 'Login successful',
      code: 'LOGIN_SUCCESS',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh token
 */
export const refreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) {
      return sendUnauthorized(res, {
        message: 'Refresh token not found',
        code: 'NO_REFRESH_TOKEN',
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== refreshToken || !user.isActive) {
      return sendUnauthorized(res, {
        message: 'Invalid refresh token',
        code: 'INVALID_REFRESH_TOKEN',
      });
    }

    // Generate new tokens
    const newToken = generateToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    await User.findByIdAndUpdate(user._id, {
      refreshToken: newRefreshToken,
      lastTokenRefresh: new Date(),
    });

    setTokenCookies(res, newToken, newRefreshToken);

    return sendSuccess(res, {
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      message: 'Token refreshed successfully',
      code: 'TOKEN_REFRESHED',
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendUnauthorized(res, {
        message: 'Refresh token expired',
        code: 'REFRESH_TOKEN_EXPIRED',
      });
    }
    next(error);
  }
};

/**
 * Logout user
 */
export const logoutUser = async (req, res, next) => {
  try {
    // Clear refresh token in database
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        refreshToken: null,
        lastTokenRefresh: new Date(),
      });
    }

    // Clear cookies
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
    };

    res.clearCookie('token', cookieOptions);
    res.clearCookie('refreshToken', cookieOptions);

    return sendSuccess(res, {
      message: 'Logged out successfully',
      code: 'LOGOUT_SUCCESS',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 */
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password -refreshToken');
    
    if (!user) {
      return sendError(res, {
        message: 'User not found',
        code: 'USER_NOT_FOUND',
        statusCode: 404,
      });
    }

    return sendSuccess(res, {
      data: user,
      message: 'Profile retrieved successfully',
      code: 'PROFILE_RETRIEVED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update current user profile
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, department, avatar } = req.body;
    
    const updates = {};
    if (name) updates.name = name;
    if (phone) updates.phone = phone;
    if (department) updates.department = department;
    if (avatar) updates.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { ...updates, updatedBy: req.user._id },
      { new: true, runValidators: true }
    ).select('-password -refreshToken');

    return sendSuccess(res, {
      data: user,
      message: 'Profile updated successfully',
      code: 'PROFILE_UPDATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Change password
 */
export const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);
    
    // Verify old password
    const isValid = await bcrypt.compare(oldPassword, user.password);
    if (!isValid) {
      return sendUnauthorized(res, {
        message: 'Current password is incorrect',
        code: 'INVALID_PASSWORD',
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await User.findByIdAndUpdate(req.user._id, {
      password: hashedPassword,
      lastTokenRefresh: new Date(),
    });

    return sendSuccess(res, {
      message: 'Password changed successfully',
      code: 'PASSWORD_CHANGED',
    });
  } catch (error) {
    next(error);
  }
};

