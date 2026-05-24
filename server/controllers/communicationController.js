import Communication from '../models/Communication.js';
import Lead from '../models/Lead.js';
import { sendSuccess, sendCreated, sendPaginatedSuccess, sendError, sendNotFound } from '../utils/responseHandler.js';

/**
 * Add communication record
 */
export const addCommunication = async (req, res, next) => {
  try {
    const { leadId, type, notes, date, duration, outcome } = req.body;

    const leadExists = await Lead.findById(leadId);
    if (!leadExists) {
      return sendNotFound(res, {
        message: 'Lead not found',
        code: 'LEAD_NOT_FOUND',
        resource: 'Lead',
      });
    }

    // Authorization: employees can only add communications to assigned leads
    if (req.user.role === 'employee' && leadExists.assignedTo?.toString() !== req.user._id.toString()) {
      return sendError(res, {
        message: 'You do not have access to add communications for this lead',
        code: 'FORBIDDEN_COMMUNICATION_CREATE',
        statusCode: 403,
      });
    }

    const communication = await Communication.create({
      leadId,
      type,
      notes,
      date: date || new Date(),
      duration: duration || 0,
      outcome: outcome || 'Neutral',
      createdBy: req.user._id,
    });

    await communication.populate('createdBy', 'name role');

    return sendCreated(res, {
      data: communication,
      message: 'Communication added successfully',
      code: 'COMMUNICATION_CREATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get communications by lead
 */
export const getCommunicationsByLead = async (req, res, next) => {
  try {
    const { leadId } = req.params;
    const lead = await Lead.findById(leadId);

    if (!lead) {
      return sendNotFound(res, {
        message: 'Lead not found',
        code: 'LEAD_NOT_FOUND',
        resource: 'Lead',
      });
    }

    if (req.user.role === 'employee' && lead.assignedTo?.toString() !== req.user._id.toString()) {
      return sendError(res, {
        message: 'You do not have access to this lead communications',
        code: 'FORBIDDEN_COMMUNICATION_VIEW',
        statusCode: 403,
      });
    }

    const communications = await Communication.find({ leadId })
      .populate('createdBy', 'name role')
      .sort({ date: -1 });

    return sendSuccess(res, {
      data: communications,
      message: 'Communications retrieved successfully',
      code: 'COMMUNICATIONS_RETRIEVED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get historic communications with search and pagination
 */
export const getCommunications = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 12 } = req.query;
    const query = {};

    if (req.user.role === 'employee') {
      query.createdBy = req.user._id;
    }

    if (search) {
      query.notes = { $regex: search.trim(), $options: 'i' };
    }

    const total = await Communication.countDocuments(query);
    const communications = await Communication.find(query)
      .populate('leadId', 'clientName companyName status')
      .populate('createdBy', 'name role')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    return sendPaginatedSuccess(res, {
      data: communications,
      total,
      page: Number(page),
      limit: Number(limit),
      message: 'Communications retrieved successfully',
      code: 'COMMUNICATIONS_RETRIEVED',
    });
  } catch (error) {
    next(error);
  }
};
