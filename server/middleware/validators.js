import { body, param, query, validationResult } from 'express-validator';

const roles = ['admin', 'manager', 'employee'];
const leadStatuses = ['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost'];
const taskStatuses = ['Pending', 'In Progress', 'Completed'];
const priorities = ['Low', 'Medium', 'High'];
const communicationTypes = ['Call', 'Email', 'Meeting', 'WhatsApp', 'SMS', 'Other'];
const communicationOutcomes = ['Positive', 'Neutral', 'Negative', 'No Contact'];

/**
 * Validation result handler
 * Returns errors in standardized format
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      code: 'VALIDATION_ERROR',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg,
        value: err.value,
      })),
    });
  }
  next();
};

/**
 * Authentication Validators
 */
export const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/).withMessage('Name can only contain letters, spaces, hyphens, and apostrophes'),
  
  body('email')
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Valid email address is required')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]+$/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
];

export const loginValidation = [
  body('email')
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Valid email address is required'),
  
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 1 }).withMessage('Password cannot be empty'),
];

export const refreshTokenValidation = [
  body('refreshToken')
    .trim()
    .notEmpty().withMessage('Refresh token is required'),
];

/**
 * User Management Validators
 */
export const createUserValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  
  body('email')
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Valid email address is required')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]+$/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
  
  body('role')
    .notEmpty().withMessage('Role is required')
    .isIn(roles).withMessage(`Role must be one of: ${roles.join(', ')}`),
  
  body('department')
    .trim()
    .optional()
    .isLength({ min: 1, max: 100 }).withMessage('Department must be between 1 and 100 characters'),
  
  body('phone')
    .trim()
    .optional()
    .matches(/^[\d\s\-\+\(\)]+$/).withMessage('Invalid phone number format'),
];

export const updateUserValidation = [
  body('name')
    .trim()
    .optional()
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  
  body('email')
    .trim()
    .toLowerCase()
    .optional()
    .isEmail().withMessage('Valid email address is required'),
  
  body('password')
    .optional()
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]+$/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
  
  body('role')
    .optional()
    .isIn(roles).withMessage(`Role must be one of: ${roles.join(', ')}`),
  
  body('department')
    .trim()
    .optional()
    .isLength({ min: 1, max: 100 }).withMessage('Department must be between 1 and 100 characters'),
  
  body('phone')
    .trim()
    .optional()
    .matches(/^[\d\s\-\+\(\)]+$/).withMessage('Invalid phone number format'),
];

export const roleValidation = [
  body('role')
    .trim()
    .notEmpty().withMessage('Role is required')
    .isIn(roles).withMessage(`Role must be one of: ${roles.join(', ')}`),
];

export const updateProfileValidation = [
  body('name')
    .trim()
    .optional()
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  
  body('phone')
    .trim()
    .optional()
    .matches(/^[\d\s\-\+\(\)]+$/).withMessage('Invalid phone number format'),
  
  body('department')
    .trim()
    .optional()
    .isLength({ min: 1, max: 100 }).withMessage('Department must be between 1 and 100 characters'),
  
  body('avatar')
    .trim()
    .optional()
    .isURL().withMessage('Avatar must be a valid URL'),
];

export const changePasswordValidation = [
  body('oldPassword')
    .notEmpty().withMessage('Current password is required'),
  
  body('newPassword')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]+$/)
    .withMessage('New password must contain uppercase, lowercase, number, and special character'),
];

/**
 * Lead Validators
 */
export const createLeadValidation = [
  body('clientName')
    .trim()
    .notEmpty().withMessage('Client name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Client name must be between 2 and 100 characters'),
  
  body('companyName')
    .trim()
    .notEmpty().withMessage('Company name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Company name must be between 2 and 100 characters'),
  
  body('email')
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Valid email address is required'),
  
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[\d\s\-\+\(\)]+$/).withMessage('Invalid phone number format'),
  
  body('industry')
    .trim()
    .notEmpty().withMessage('Industry is required')
    .isLength({ min: 1, max: 100 }).withMessage('Industry must be less than 100 characters'),
  
  body('source')
    .trim()
    .optional()
    .isLength({ min: 1, max: 100 }).withMessage('Source must be less than 100 characters'),
  
  body('status')
    .optional()
    .isIn(leadStatuses).withMessage(`Status must be one of: ${leadStatuses.join(', ')}`),
  
  body('dealValue')
    .optional()
    .isFloat({ min: 0 }).withMessage('Deal value must be a positive number'),
  
  body('notes')
    .trim()
    .optional()
    .isLength({ max: 2000 }).withMessage('Notes must be less than 2000 characters'),
  
  body('assignedTo')
    .optional()
    .isMongoId().withMessage('Invalid user ID format'),
];

export const updateLeadValidation = [
  body('status')
    .optional()
    .isIn(leadStatuses).withMessage(`Status must be one of: ${leadStatuses.join(', ')}`),
  
  body('dealValue')
    .optional()
    .isFloat({ min: 0 }).withMessage('Deal value must be a positive number'),
  
  body('notes')
    .trim()
    .optional()
    .isLength({ max: 2000 }).withMessage('Notes must be less than 2000 characters'),
  
  body('assignedTo')
    .optional()
    .isMongoId().withMessage('Invalid user ID format'),
];

/**
 * Task Validators
 */
export const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  
  body('description')
    .trim()
    .optional()
    .isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
  
  body('assignedTo')
    .optional()
    .isMongoId().withMessage('Invalid user ID format'),
  
  body('priority')
    .optional()
    .isIn(priorities).withMessage(`Priority must be one of: ${priorities.join(', ')}`),
  
  body('dueDate')
    .notEmpty().withMessage('Due date is required')
    .isISO8601().withMessage('Due date must be a valid date')
    .custom((value) => {
      if (new Date(value) < new Date()) {
        throw new Error('Due date cannot be in the past');
      }
      return true;
    }),
  
  body('status')
    .optional()
    .isIn(taskStatuses).withMessage(`Status must be one of: ${taskStatuses.join(', ')}`),
];

export const updateTaskValidation = [
  body('title')
    .trim()
    .optional()
    .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  
  body('description')
    .trim()
    .optional()
    .isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
  
  body('priority')
    .optional()
    .isIn(priorities).withMessage(`Priority must be one of: ${priorities.join(', ')}`),
  
  body('status')
    .optional()
    .isIn(taskStatuses).withMessage(`Status must be one of: ${taskStatuses.join(', ')}`),
  
  body('dueDate')
    .optional()
    .isISO8601().withMessage('Due date must be a valid date'),
];

/**
 * Communication Validators
 */
export const createCommunicationValidation = [
  body('leadId')
    .notEmpty().withMessage('Lead ID is required')
    .isMongoId().withMessage('Valid lead ID is required'),
  
  body('type')
    .notEmpty().withMessage('Communication type is required')
    .isIn(communicationTypes).withMessage(`Type must be one of: ${communicationTypes.join(', ')}`),
  
  body('notes')
    .trim()
    .notEmpty().withMessage('Notes are required')
    .isLength({ min: 1, max: 2000 }).withMessage('Notes must be between 1 and 2000 characters'),
  
  body('date')
    .optional()
    .isISO8601().withMessage('Date must be a valid ISO 8601 date'),
  
  body('duration')
    .optional()
    .isInt({ min: 0, max: 1440 }).withMessage('Duration must be between 0 and 1440 minutes'),
  
  body('outcome')
    .optional()
    .isIn(communicationOutcomes).withMessage(`Outcome must be one of: ${communicationOutcomes.join(', ')}`),
];

export const updateCommunicationValidation = [
  body('type')
    .optional()
    .isIn(communicationTypes).withMessage(`Type must be one of: ${communicationTypes.join(', ')}`),
  
  body('notes')
    .trim()
    .optional()
    .isLength({ min: 1, max: 2000 }).withMessage('Notes must be between 1 and 2000 characters'),
  
  body('duration')
    .optional()
    .isInt({ min: 0, max: 1440 }).withMessage('Duration must be between 0 and 1440 minutes'),
  
  body('outcome')
    .optional()
    .isIn(communicationOutcomes).withMessage(`Outcome must be one of: ${communicationOutcomes.join(', ')}`),
];

/**
 * ID and Query Validators
 */
export const idValidation = [
  param('id')
    .isMongoId().withMessage('Valid MongoDB ID is required'),
];

export const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be at least 1'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
];

export const searchValidation = [
  query('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 }).withMessage('Search query must be between 1 and 200 characters'),
];

export const filterValidation = [
  query('status')
    .optional()
    .isIn([...leadStatuses, ...taskStatuses]).withMessage('Invalid status'),
  
  query('role')
    .optional()
    .isIn(roles).withMessage(`Role must be one of: ${roles.join(', ')}`),
];
