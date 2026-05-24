import Lead from '../models/Lead.js';
import Task from '../models/Task.js';
import Communication from '../models/Communication.js';

/**
 * Check if user owns or is authorized to access a lead
 * Admins and managers can access all leads
 * Employees can only access leads assigned to them
 */
export const checkLeadAccess = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found',
        code: 'LEAD_NOT_FOUND',
      });
    }

    // Admin and managers can access all leads
    if (['admin', 'manager'].includes(req.user.role)) {
      req.lead = lead;
      return next();
    }

    // Employees can only access leads assigned to them
    if (req.user.role === 'employee') {
      if (lead.assignedTo?.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this lead',
          code: 'FORBIDDEN_LEAD_ACCESS',
        });
      }
    }

    req.lead = lead;
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking lead access',
      code: 'ACCESS_CHECK_FAILED',
    });
  }
};

/**
 * Check if user can modify a lead
 * Only admins and managers can modify
 */
export const checkLeadModifyAccess = (req, res, next) => {
  if (!['admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Only managers and admins can modify leads',
      code: 'FORBIDDEN_LEAD_MODIFY',
    });
  }
  next();
};

/**
 * Check if user owns or is authorized to access a task
 */
export const checkTaskAccess = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        code: 'TASK_NOT_FOUND',
      });
    }

    // Admin and managers can access all tasks
    if (['admin', 'manager'].includes(req.user.role)) {
      req.task = task;
      return next();
    }

    // Employees can only access tasks assigned to them
    if (req.user.role === 'employee') {
      if (task.assignedTo?.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this task',
          code: 'FORBIDDEN_TASK_ACCESS',
        });
      }
    }

    req.task = task;
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking task access',
      code: 'ACCESS_CHECK_FAILED',
    });
  }
};

/**
 * Check if user can assign tasks (manager/admin only)
 */
export const checkTaskAssignAccess = (req, res, next) => {
  if (!['admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Only managers and admins can assign tasks',
      code: 'FORBIDDEN_TASK_ASSIGN',
    });
  }
  next();
};

/**
 * Check if user owns a communication record
 */
export const checkCommunicationAccess = async (req, res, next) => {
  try {
    const communication = await Communication.findById(req.params.id);
    
    if (!communication) {
      return res.status(404).json({
        success: false,
        message: 'Communication record not found',
        code: 'COMMUNICATION_NOT_FOUND',
      });
    }

    // Admins can access all communications
    if (req.user.role === 'admin') {
      req.communication = communication;
      return next();
    }

    // Managers and employees can only access communications for leads they can see
    if (['manager', 'employee'].includes(req.user.role)) {
      const lead = await Lead.findById(communication.leadId);
      
      if (!lead) {
        return res.status(404).json({
          success: false,
          message: 'Associated lead not found',
          code: 'LEAD_NOT_FOUND',
        });
      }

      // Employees can only access if assigned to this lead
      if (req.user.role === 'employee' && lead.assignedTo?.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this communication',
          code: 'FORBIDDEN_COMMUNICATION_ACCESS',
        });
      }
    }

    req.communication = communication;
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking communication access',
      code: 'ACCESS_CHECK_FAILED',
    });
  }
};

/**
 * Check if user can view team analytics (manager/admin only)
 */
export const checkAnalyticsAccess = (req, res, next) => {
  if (!['admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Only managers and admins can view team analytics',
      code: 'FORBIDDEN_ANALYTICS_ACCESS',
    });
  }
  next();
};

/**
 * Check if user can manage team members (admin only)
 */
export const checkUserManageAccess = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only administrators can manage team members',
      code: 'FORBIDDEN_USER_MANAGE',
    });
  }
  next();
};

/**
 * Check if user is trying to modify own data or is admin
 */
export const checkOwnDataOrAdmin = (req, res, next) => {
  const targetUserId = req.params.id;
  const isOwnData = req.user._id.toString() === targetUserId;
  const isAdmin = req.user.role === 'admin';

  if (!isOwnData && !isAdmin) {
    return res.status(403).json({
      success: false,
      message: 'You can only modify your own data',
      code: 'FORBIDDEN_DATA_MODIFY',
    });
  }
  next();
};
