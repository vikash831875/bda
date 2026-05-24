import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { sendSuccess, sendPaginatedSuccess, sendCreated, sendError, sendNotFound, sendConflict, sendUnauthorized } from '../utils/responseHandler.js';

/**
 * Get all users (admin only)
 * Supports search, filtering by role, and pagination
 */
export const getUsers = async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 12, sort = 'createdAt' } = req.query;
    const query = {};

    // Role filter
    if (role) {
      query.role = role;
    }

    // Search by name or email (case-insensitive)
    if (search) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    // Count total documents
    const total = await User.countDocuments(query);

    // Fetch paginated results
    const users = await User.find(query)
      .select('-password -refreshToken')
      .sort({ [sort]: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    return sendPaginatedSuccess(res, {
      data: users,
      total,
      page: Number(page),
      limit: Number(limit),
      message: 'Users retrieved successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user by ID
 * Admin can view any user, users can view their own profile
 */
export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check authorization: admin can view any user, employee can only view self
    if (req.user.role === 'employee' && req.user._id.toString() !== id) {
      return sendError(res, {
        message: 'You can only view your own profile',
        code: 'FORBIDDEN_USER_VIEW',
        statusCode: 403,
      });
    }

    const user = await User.findById(id).select('-password -refreshToken');
    if (!user) {
      return sendNotFound(res, {
        message: 'User not found',
        code: 'USER_NOT_FOUND',
        resource: 'User',
      });
    }

    return sendSuccess(res, {
      data: user,
      message: 'User retrieved successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new user (admin only)
 */
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, department } = req.body;

    // Check if email exists
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return sendConflict(res, {
        message: 'Email already registered',
        code: 'EMAIL_EXISTS',
        field: 'email',
      });
    }

    // Password is now required (no default hardcoded password)
    if (!password) {
      return sendError(res, {
        message: 'Password is required',
        code: 'PASSWORD_REQUIRED',
        statusCode: 400,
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
      role: role || 'employee',
      phone: phone || '',
      department: department || 'Sales',
      isActive: true,
      createdBy: req.user._id,
    });

    return sendCreated(res, {
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        department: user.department,
      },
      message: 'User created successfully',
      code: 'USER_CREATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user (admin only, except for own profile)
 */
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, role, phone, department, password } = req.body;

    // Authorization check: admin can update anyone, users can only update themselves
    if (req.user.role !== 'admin' && req.user._id.toString() !== id) {
      return sendError(res, {
        message: 'You can only update your own profile',
        code: 'FORBIDDEN_USER_UPDATE',
        statusCode: 403,
      });
    }

    // Non-admin users cannot change their role
    if (req.user.role !== 'admin' && role) {
      return sendError(res, {
        message: 'Only administrators can change user roles',
        code: 'FORBIDDEN_ROLE_CHANGE',
        statusCode: 403,
      });
    }

    // Find user
    const user = await User.findById(id);
    if (!user) {
      return sendNotFound(res, {
        message: 'User not found',
        code: 'USER_NOT_FOUND',
        resource: 'User',
      });
    }

    // Check email uniqueness
    if (email && email.toLowerCase() !== user.email) {
      const emailExists = await User.findOne({ email: email.toLowerCase() });
      if (emailExists) {
        return sendConflict(res, {
          message: 'Email already in use',
          code: 'EMAIL_EXISTS',
          field: 'email',
        });
      }
      user.email = email.toLowerCase();
    }

    // Update fields
    if (name) user.name = name;
    if (role && req.user.role === 'admin') user.role = role;
    if (phone !== undefined) user.phone = phone;
    if (department) user.department = department;
    user.updatedBy = req.user._id;

    // Hash password if provided
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
      user.lastTokenRefresh = new Date(); // Invalidate existing tokens
    }

    await user.save();

    return sendSuccess(res, {
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        department: user.department,
      },
      message: 'User updated successfully',
      code: 'USER_UPDATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Change user role (admin only)
 */
export const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return sendNotFound(res, {
        message: 'User not found',
        code: 'USER_NOT_FOUND',
        resource: 'User',
      });
    }

    // Admin cannot change own role
    if (req.user._id.toString() === id) {
      return sendError(res, {
        message: 'You cannot change your own role',
        code: 'CANNOT_CHANGE_OWN_ROLE',
        statusCode: 400,
      });
    }

    user.role = role;
    user.updatedBy = req.user._id;
    await user.save();

    return sendSuccess(res, {
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      message: 'User role updated successfully',
      code: 'USER_ROLE_UPDATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Deactivate user (soft delete)
 */
export const deactivateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Admin cannot deactivate themselves
    if (req.user._id.toString() === id) {
      return sendError(res, {
        message: 'You cannot deactivate your own account',
        code: 'CANNOT_DEACTIVATE_SELF',
        statusCode: 400,
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return sendNotFound(res, {
        message: 'User not found',
        code: 'USER_NOT_FOUND',
        resource: 'User',
      });
    }

    user.isActive = false;
    user.refreshToken = null;
    user.updatedBy = req.user._id;
    await user.save();

    return sendSuccess(res, {
      message: 'User deactivated successfully',
      code: 'USER_DEACTIVATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reactivate user
 */
export const reactivateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return sendNotFound(res, {
        message: 'User not found',
        code: 'USER_NOT_FOUND',
        resource: 'User',
      });
    }

    user.isActive = true;
    user.updatedBy = req.user._id;
    await user.save();

    return sendSuccess(res, {
      message: 'User reactivated successfully',
      code: 'USER_REACTIVATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user (admin only, hard delete)
 */
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Admin cannot delete themselves
    if (req.user._id.toString() === id) {
      return sendError(res, {
        message: 'You cannot delete your own account',
        code: 'CANNOT_DELETE_SELF',
        statusCode: 400,
      });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return sendNotFound(res, {
        message: 'User not found',
        code: 'USER_NOT_FOUND',
        resource: 'User',
      });
    }

    return sendSuccess(res, {
      message: 'User deleted successfully',
      code: 'USER_DELETED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user statistics (admin/manager only)
 */
export const getUserStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ isActive: true });
    const adminCount = await User.countDocuments({ role: 'admin', isActive: true });
    const managerCount = await User.countDocuments({ role: 'manager', isActive: true });
    const employeeCount = await User.countDocuments({ role: 'employee', isActive: true });
    const inactiveCount = await User.countDocuments({ isActive: false });

    return sendSuccess(res, {
      data: {
        totalUsers,
        adminCount,
        managerCount,
        employeeCount,
        inactiveCount,
      },
      message: 'User statistics retrieved successfully',
    });
  } catch (error) {
    next(error);
  }
};
