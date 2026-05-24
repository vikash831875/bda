import express from 'express';
import { createTask, getTasks, updateTask, deleteTask } from '../controllers/taskController.js';
import { protect, managerOrAdmin } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { createTaskValidation, updateTaskValidation, idValidation, paginationValidation } from '../middleware/validators.js';
import asyncHandler from '../utils/asyncHandler.js';
const router = express.Router();

router.use(protect);
router.get('/', paginationValidation, validateRequest, asyncHandler(getTasks));
router.post('/', managerOrAdmin, createTaskValidation, validateRequest, asyncHandler(createTask));
router.put('/:id', idValidation, managerOrAdmin, updateTaskValidation, validateRequest, asyncHandler(updateTask));
router.delete('/:id', idValidation, managerOrAdmin, validateRequest, asyncHandler(deleteTask));

export default router;
