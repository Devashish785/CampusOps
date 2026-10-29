// routes/ticketRoutes.js — Ticket Service
//
// PURPOSE: Maps HTTP methods + URL paths → ticket controller functions.
//
// REST API CONVENTIONS USED HERE:
// POST   /api/tickets           → Create a new ticket
// GET    /api/tickets           → Get all tickets (with optional filters)
// GET    /api/tickets/:id       → Get one specific ticket
// PATCH  /api/tickets/:id/status → Update only the status field of a ticket
//
// WHY PATCH AND NOT PUT?
// PUT    → Replace the ENTIRE resource with new data
// PATCH  → Update only SPECIFIC fields of the resource
// Since we only want to change the "status" field, PATCH is semantically correct.

const express = require('express');
const { body } = require('express-validator');
const {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicketStatus,
} = require('../controllers/ticketController');

const router = express.Router();

// ---------------------------------------------------------------
// Validation rules for creating a ticket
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

  // reportedBy must be a valid MongoDB ObjectId (24-character hex string)
  body('reportedBy')
    .notEmpty().withMessage('reportedBy (user ID) is required')
    .isMongoId().withMessage('reportedBy must be a valid MongoDB ObjectId'),
];

// ---------------------------------------------------------------
// Route Definitions
// ---------------------------------------------------------------

router.post('/', createTicketValidation, createTicket);
router.get('/', getAllTickets);
router.get('/:id', getTicketById);
router.patch('/:id/status', updateTicketStatus);

module.exports = router;
