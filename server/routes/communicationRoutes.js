import express from 'express';
import { param } from 'express-validator';
import { addCommunication, getCommunicationsByLead, getCommunications } from '../controllers/communicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { createCommunicationValidation, paginationValidation } from '../middleware/validators.js';
import asyncHandler from '../utils/asyncHandler.js';
const router = express.Router();

router.use(protect);
router.get('/', paginationValidation, validateRequest, asyncHandler(getCommunications));
router.post('/', createCommunicationValidation, validateRequest, asyncHandler(addCommunication));
router.get('/lead/:leadId', [
  param('leadId').isMongoId().withMessage('Valid lead ID is required'),
  validateRequest,
], asyncHandler(getCommunicationsByLead));

export default router;
