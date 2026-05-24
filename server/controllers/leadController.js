import Lead from '../models/Lead.js';
import Communication from '../models/Communication.js';
import User from '../models/User.js';
import { createCsv } from '../utils/csvUtil.js';
import { sendSuccess, sendPaginatedSuccess, sendCreated, sendError, sendNotFound } from '../utils/responseHandler.js';

/**
 * Create new lead
 */
export const createLead = async (req, res, next) => {
  try {
    const { assignedTo } = req.body;

    // Verify assigned user exists if provided
    if (assignedTo) {
      const assignee = await User.findById(assignedTo);
      if (!assignee) {
        return sendError(res, {
          message: 'Assigned user not found',
          code: 'USER_NOT_FOUND',
          statusCode: 400,
        });
      }
    }

    // Create lead with audit trail
    const lead = await Lead.create({
      ...req.body,
      createdBy: req.user._id,
    });

    await lead.populate('assignedTo', 'name email role');

    return sendCreated(res, {
      data: lead,
      message: 'Lead created successfully',
      code: 'LEAD_CREATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get leads with filtering, search, and pagination
 * Employees see only assigned leads
 * Managers/Admins see all leads
 */
export const getLeads = async (req, res, next) => {
  try {
    const { status, search, sort = 'createdAt', page = 1, limit = 12 } = req.query;
    const query = {};

    // Role-based filtering
    if (req.user.role === 'employee') {
      // Employees only see leads assigned to them
      query.assignedTo = req.user._id;
    }

    // Status filter
    if (status) {
      query.status = status;
    }

    // Search by name, company, email, or phone
    if (search) {
      query.$or = [
        { clientName: { $regex: search.trim(), $options: 'i' } },
        { companyName: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
        { phone: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    // Count total
    const total = await Lead.countDocuments(query);

    // Fetch paginated leads
    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name')
      .sort({ [sort]: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    return sendPaginatedSuccess(res, {
      data: leads,
      total,
      page: Number(page),
      limit: Number(limit),
      message: 'Leads retrieved successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get lead by ID with communications
 * Employees can only view leads assigned to them
 */
export const getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name');

    if (!lead) {
      return sendNotFound(res, {
        message: 'Lead not found',
        code: 'LEAD_NOT_FOUND',
        resource: 'Lead',
      });
    }

    // Authorization: employees can only view assigned leads
    if (req.user.role === 'employee' && lead.assignedTo?._id.toString() !== req.user._id.toString()) {
      return sendError(res, {
        message: 'You do not have access to this lead',
        code: 'FORBIDDEN_LEAD_ACCESS',
        statusCode: 403,
      });
    }

    // Fetch communications
    const communications = await Communication.find({ leadId: lead._id })
      .populate('createdBy', 'name role')
      .sort({ date: -1 });

    return sendSuccess(res, {
      data: {
        lead,
        communications,
      },
      message: 'Lead details retrieved successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update lead
 * Only managers and admins can update
 */
export const updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return sendNotFound(res, {
        message: 'Lead not found',
        code: 'LEAD_NOT_FOUND',
        resource: 'Lead',
      });
    }

    // Verify assigned user exists if provided
    if (req.body.assignedTo) {
      const assignee = await User.findById(req.body.assignedTo);
      if (!assignee) {
        return sendError(res, {
          message: 'Assigned user not found',
          code: 'USER_NOT_FOUND',
          statusCode: 400,
        });
      }
    }

    // Update lead with audit trail
    Object.assign(lead, req.body);
    lead.updatedBy = req.user._id;
    await lead.save();

    await lead.populate('assignedTo', 'name email role');
    await lead.populate('createdBy', 'name');

    return sendSuccess(res, {
      data: lead,
      message: 'Lead updated successfully',
      code: 'LEAD_UPDATED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete lead
 * Only managers and admins can delete
 */
export const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) {
      return sendNotFound(res, {
        message: 'Lead not found',
        code: 'LEAD_NOT_FOUND',
        resource: 'Lead',
      });
    }

    // Delete associated communications
    await Communication.deleteMany({ leadId: lead._id });

    return sendSuccess(res, {
      message: 'Lead deleted successfully',
      code: 'LEAD_DELETED',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export leads to CSV
 * Managers and admins can export all leads
 * Employees can only export their assigned leads
 */
export const exportLeadsCsv = async (req, res, next) => {
  try {
    const query = {};

    // Role-based filtering
    if (req.user.role === 'employee') {
      query.assignedTo = req.user._id;
    }

    const leads = await Lead.find(query).populate('assignedTo', 'name').lean();

    if (leads.length === 0) {
      return sendError(res, {
        message: 'No leads to export',
        code: 'NO_DATA_TO_EXPORT',
        statusCode: 400,
      });
    }

    // Sanitize CSV data to prevent injection attacks
    const sanitizedLeads = leads.map(lead => ({
      clientName: String(lead.clientName).replace(/[<>='"]/g, ''),
      companyName: String(lead.companyName).replace(/[<>='"]/g, ''),
      email: lead.email,
      phone: lead.phone,
      industry: lead.industry,
      status: lead.status,
      dealValue: lead.dealValue,
      assignedTo: lead.assignedTo?.name || 'Unassigned',
      createdAt: new Date(lead.createdAt).toLocaleDateString(),
    }));

    const csvData = createCsv(sanitizedLeads);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=leads-export.csv');
    res.send(csvData);
  } catch (error) {
    next(error);
  }
};
