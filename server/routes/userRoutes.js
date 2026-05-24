import express from 'express';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserRole,
  deleteUser,
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { createUserValidation, updateUserValidation, roleValidation, idValidation, paginationValidation } from '../middleware/validators.js';
import asyncHandler from '../utils/asyncHandler.js';
const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/', paginationValidation, validateRequest, asyncHandler(getUsers));
router.post('/', createUserValidation, validateRequest, asyncHandler(createUser));
router.get('/:id', idValidation, validateRequest, asyncHandler(getUserById));
router.put('/:id', idValidation, updateUserValidation, validateRequest, asyncHandler(updateUser));
router.put('/:id/role', idValidation, roleValidation, validateRequest, asyncHandler(updateUserRole));
router.delete('/:id', idValidation, validateRequest, asyncHandler(deleteUser));

export default router;
