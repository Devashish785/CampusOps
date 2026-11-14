// routes/ticketRoutes.js — Ticket Service
//
// UPDATED FOR DAY 2: Protected routes with JWT auth
//
// ROUTE ACCESS LEVELS:
// Public    → GET /api/tickets, GET /api/tickets/:id  (anyone can VIEW tickets)
// Protected → POST /api/tickets  (must be logged in to CREATE a ticket)
// Protected → PATCH /api/tickets/:id/status  (must be staff or admin to UPDATE status)
//
// WHY ALLOW PUBLIC READ?
// In many campus systems, the issue board is publicly visible.
// Students can browse issues without logging in.
// But to SUBMIT an issue, you must be authenticated (so we know who reported it).
// Admins and staff can see all issues to plan maintenance.
//
// This is a deliberate product design decision we can discuss with the teacher.

const express = require('express');
const { body } = require('express-validator');
const {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicketStatus,
} = require('../controllers/ticketController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// ---------------------------------------------------------------
// Validation rules for creating a ticket
// Note: reportedBy is REMOVED from validation — it now comes from the JWT token
// ---------------------------------------------------------------
const createTicketValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 5, max: 100 }).withMessage('Title must be 5–100 characters'),

  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10, max: 1000 }).withMessage('Description must be 10–1000 characters'),

  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn([
      'classroom', 'hostel', 'laboratory', 'cafeteria',
      'library', 'sports', 'sanitation', 'electrical', 'plumbing', 'other',
    ]).withMessage('Invalid category'),

  body('location')
    .trim()
    .notEmpty().withMessage('Location is required')
    .isLength({ max: 100 }).withMessage('Location cannot exceed 100 characters'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
];

// ---------------------------------------------------------------
// PUBLIC ROUTES
// ---------------------------------------------------------------
// Anyone can view tickets — no login required
router.get('/', getAllTickets);
router.get('/:id', getTicketById);

// ---------------------------------------------------------------
// PROTECTED ROUTES — login required
// ---------------------------------------------------------------
// POST /api/tickets — must be logged in to create a ticket
// Middleware chain: protect → createTicketValidation → createTicket
router.post('/', protect, createTicketValidation, createTicket);

// PATCH /api/tickets/:id/status — only staff or admin can change ticket status
// A student should NOT be able to mark their own ticket as "resolved"
// protect runs first (checks login) → authorize checks role → controller runs
router.patch('/:id/status', protect, authorize('admin', 'staff'), updateTicketStatus);

module.exports = router;
