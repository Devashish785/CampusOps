// controllers/ticketController.js — Ticket Service
//
// PURPOSE: Contains the business logic for ticket-related API endpoints.
//
// CROSS-SERVICE NOTE:
// The Ticket Service stores a userId (reportedBy) from the User Service.
// At this stage, we trust the client to send a valid userId.
// In the future, we will validate this by:
//   1. Requiring a JWT token (which contains the userId)
//   2. The API Gateway will verify the token and forward the userId
//   3. The Ticket Service will use that trusted userId, not the client's input
// This is the correct production pattern. For now, we document the limitation.

const Ticket = require('../models/Ticket');
const { validationResult } = require('express-validator');

// ---------------------------------------------------------------
// @desc    Create a new ticket (campus issue report)
// @route   POST /api/tickets
// @access  Public for now (will require student auth in future)
// ---------------------------------------------------------------
const createTicket = async (req, res) => {
  // Check for validation errors first
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  const { title, description, category, location, priority, reportedBy } = req.body;

  try {
    const ticket = await Ticket.create({
      title,
      description,
      category,
      location,
      priority,   // optional — defaults to 'medium' if not provided
      reportedBy, // MongoDB ObjectId of the user who reported this issue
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

module.exports = { createTicket, getAllTickets, getTicketById, updateTicketStatus };
