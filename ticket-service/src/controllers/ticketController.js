// controllers/ticketController.js — Ticket Service
//
// PURPOSE: Contains the business logic for ticket-related API endpoints.
//
// DAY 2 UPDATE — AUTHENTICATION INTEGRATED:
// createTicket now uses req.user.id (from the verified JWT token) as reportedBy.
// The client no longer sends reportedBy in the request body.
// This is SECURE — a student cannot report a ticket as someone else.
// The token tells us exactly who is making the request, and we trust that.

const Ticket = require('../models/Ticket');
const { validationResult } = require('express-validator');

// ---------------------------------------------------------------
// @desc    Create a new ticket (campus issue report)
// @route   POST /api/tickets
// @access  Protected — must be logged in (student, staff, or admin)
// ---------------------------------------------------------------
const createTicket = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  const { title, description, category, location, priority } = req.body;

  try {
    const ticket = await Ticket.create({
      title,
      description,
      category,
      location,
      priority,
      // KEY CHANGE: reportedBy now comes from the verified JWT token (req.user.id)
      // NOT from the request body. This prevents impersonation.
      // req.user is set by the protect middleware after verifying the token.
      reportedBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: 'Ticket created successfully',
      data: ticket,
    });
  } catch (error) {
    console.error('[createTicket] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while creating ticket',
    });
  }
};

// ---------------------------------------------------------------
// @desc    Get all tickets with optional status/category filter
// @route   GET /api/tickets
// @access  Public for now
// ---------------------------------------------------------------
const getAllTickets = async (req, res) => {
  try {
    // Build a dynamic query object from URL query parameters
    // Example: GET /api/tickets?status=open&category=classroom
    // req.query.status → 'open'
    // req.query.category → 'classroom'
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.category) query.category = req.query.category;
    if (req.query.priority) query.priority = req.query.priority;

    // Sort by newest first (createdAt: -1 means descending order)
    const tickets = await Ticket.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets,
    });
  } catch (error) {
    console.error('[getAllTickets] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching tickets',
    });
  }
};

// ---------------------------------------------------------------
// @desc    Get a single ticket by ID
// @route   GET /api/tickets/:id
// @access  Public for now
// ---------------------------------------------------------------
const getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket ID format',
      });
    }
    console.error('[getTicketById] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching ticket',
    });
  }
};

// ---------------------------------------------------------------
// @desc    Update ticket status (e.g. open → in_progress → resolved)
// @route   PATCH /api/tickets/:id/status
// @access  Public for now (will require admin/staff auth)
// ---------------------------------------------------------------
const updateTicketStatus = async (req, res) => {
  const { status } = req.body;

  // Validate status value before touching the database
  const validStatuses = ['open', 'in_progress', 'resolved', 'closed'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${validStatuses.join(', ')}`,
    });
  }

  try {
    // findByIdAndUpdate with { new: true } returns the UPDATED document
    // Without { new: true }, it returns the OLD document before the update
    const updateData = { status };
    if (status === 'resolved') {
      updateData.resolvedAt = new Date(); // record when it was resolved
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true } // runValidators re-runs schema validation
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Ticket status updated to '${status}'`,
      data: ticket,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket ID format',
      });
    }
    console.error('[updateTicketStatus] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while updating ticket',
    });
  }
};

// ---------------------------------------------------------------
// @desc    Get tickets reported by currently logged-in user
// @route   GET /api/tickets/my
// @access  Protected
// ---------------------------------------------------------------
const getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ reportedBy: req.user.id }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets,
    });
  } catch (error) {
    console.error('[getMyTickets] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching your tickets',
    });
  }
};

// ---------------------------------------------------------------
// @desc    Assign ticket to staff / admin member
// @route   PATCH /api/tickets/:id/assign
// @access  Protected (admin, staff)
// ---------------------------------------------------------------
const assignTicket = async (req, res) => {
  const { assignedTo } = req.body;

  if (!assignedTo) {
    return res.status(400).json({
      success: false,
      message: 'assignedTo user ID is required',
    });
  }

  try {
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { assignedTo },
      { new: true, runValidators: true }
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Ticket assigned successfully',
      data: ticket,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID format',
      });
    }
    console.error('[assignTicket] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while assigning ticket',
    });
  }
};

// ---------------------------------------------------------------
// @desc    Get dashboard metrics / ticket stats
// @route   GET /api/tickets/stats
// @access  Protected
// ---------------------------------------------------------------
const getTicketStats = async (req, res) => {
  try {
    const total = await Ticket.countDocuments();
    const open = await Ticket.countDocuments({ status: 'open' });
    const inProgress = await Ticket.countDocuments({ status: 'in_progress' });
    const resolved = await Ticket.countDocuments({ status: 'resolved' });
    const closed = await Ticket.countDocuments({ status: 'closed' });

    // Category breakdown
    const categoryStats = await Ticket.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    // Priority breakdown
    const priorityStats = await Ticket.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    return res.status(200).json({
      success: true,
      data: {
        total,
        open,
        inProgress,
        resolved,
        closed,
        byCategory: categoryStats,
        byPriority: priorityStats,
      },
    });
  } catch (error) {
    console.error('[getTicketStats] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error calculating ticket stats',
    });
  }
};

module.exports = {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicketStatus,
  getMyTickets,
  assignTicket,
  getTicketStats,
};
