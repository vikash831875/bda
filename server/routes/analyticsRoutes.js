import express from 'express';
import { getAnalytics } from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
const router = express.Router();

router.use(protect);
router.get('/', asyncHandler(getAnalytics));

export default router;
