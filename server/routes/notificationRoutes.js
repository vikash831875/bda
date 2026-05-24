import express from 'express';
import { getNotifications } from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
const router = express.Router();

router.use(protect);
router.get('/', asyncHandler(getNotifications));

export default router;
