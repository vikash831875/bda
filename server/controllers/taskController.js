import Task from '../models/Task.js';
import User from '../models/User.js';
import { sendSuccess, sendCreated, sendPaginatedSuccess, sendError, sendNotFound } from '../utils/responseHandler.js';

/**
 * Create new task
 * Admin and manager only
 */
export const createTask = async (req, res, next) => {
  try {
    const { assignedTo } = req.body;

    if (assignedTo) {
      const assignee = await User.findById(assignedTo);
      if (!assignee) {
        return sendError(res, {
          message: 'Assigned user not found',
          code: 'USER_NOT_FOUND',
          statusCode: 400,
        });
      }
    }

    const task = await Task.create({
      ...req.body,
      createdBy: req.user._id,
    });

    await task.populate('assignedTo', 'name email role');

    return sendCreated(res, {
      data: task,
      message: 'Task created successfully',
      code: 'TASK_CREATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get tasks paginated
 * Employees see only assigned tasks
 */
export const getTasks = async (req, res, next) => {
  try {
    const { status, assignedTo, search, page = 1, limit = 12 } = req.query;
    const query = {};

    if (req.user.role === 'employee') {
      query.assignedTo = req.user._id;
    }

    if (status) query.status = status;
    if (assignedTo && ['manager', 'admin'].includes(req.user.role)) {
      query.assignedTo = assignedTo;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const total = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name')
      .sort({ dueDate: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    return sendPaginatedSuccess(res, {
      data: tasks,
      total,
      page: Number(page),
      limit: Number(limit),
      message: 'Tasks retrieved successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update task
 * Only managers and admins can update tasks
 */
export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return sendNotFound(res, {
        message: 'Task not found',
        code: 'TASK_NOT_FOUND',
        resource: 'Task',
      });
    }

    if (req.body.assignedTo) {
      const assignee = await User.findById(req.body.assignedTo);
      if (!assignee) {
        return sendError(res, {
          message: 'Assigned user not found',
          code: 'USER_NOT_FOUND',
          statusCode: 400,
        });
      }
    }

    Object.assign(task, req.body);
    task.updatedBy = req.user._id;
    await task.save();

    await task.populate('assignedTo', 'name email role');
    await task.populate('createdBy', 'name');

    return sendSuccess(res, {
      data: task,
      message: 'Task updated successfully',
      code: 'TASK_UPDATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete task
 * Only managers and admins can delete tasks
 */
export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return sendNotFound(res, {
        message: 'Task not found',
        code: 'TASK_NOT_FOUND',
        resource: 'Task',
      });
    }

    return sendSuccess(res, {
      message: 'Task deleted successfully',
      code: 'TASK_DELETED',
    });
  } catch (error) {
    next(error);
  }
};
