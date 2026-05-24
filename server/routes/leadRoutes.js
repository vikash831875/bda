import express from 'express';
import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  exportLeadsCsv,
} from '../controllers/leadController.js';
import { protect, managerOrAdmin } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { createLeadValidation, updateLeadValidation, idValidation, paginationValidation } from '../middleware/validators.js';
import asyncHandler from '../utils/asyncHandler.js';
const router = express.Router();

router.use(protect);
router.get('/', paginationValidation, validateRequest, asyncHandler(getLeads));
router.post('/', createLeadValidation, validateRequest, asyncHandler(createLead));
router.get('/export', asyncHandler(exportLeadsCsv));
router.get('/:id', idValidation, validateRequest, asyncHandler(getLeadById));
router.put('/:id', idValidation, managerOrAdmin, updateLeadValidation, validateRequest, asyncHandler(updateLead));
router.delete('/:id', idValidation, managerOrAdmin, validateRequest, asyncHandler(deleteLead));

export default router;
