import express from 'express';
import {
  registerUser,
  loginUser,
  logoutUser,
  getProfile,
  refreshToken,
  updateProfile,
  changePassword,
} from '../controllers/authController.js';
import {
  registerValidation,
  loginValidation,
  updateProfileValidation,
  changePasswordValidation,
} from '../middleware/validators.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import { loginRateLimit, registerRateLimit } from '../middleware/rateLimitMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
const router = express.Router();

router.post('/register', registerRateLimit, registerValidation, validateRequest, asyncHandler(registerUser));
router.post('/login', loginRateLimit, loginValidation, validateRequest, asyncHandler(loginUser));
router.post('/refresh', asyncHandler(refreshToken));
router.post('/logout', protect, asyncHandler(logoutUser));
router.get('/profile', protect, asyncHandler(getProfile));
router.put('/profile', protect, updateProfileValidation, validateRequest, asyncHandler(updateProfile));
router.put('/change-password', protect, changePasswordValidation, validateRequest, asyncHandler(changePassword));

export default router;
