// routes/userRoutes.js — User Service
//
// UPDATED FOR DAY 2: Added login route + protected routes
//
// ROUTE ACCESS LEVELS:
// Public  → Anyone can call (no token needed): register, login
// Protected → Must send a valid JWT token: get users, get user by id
// Admin-only → Must be logged in AND have role='admin': (coming later)
//
// HOW MIDDLEWARE CHAIN WORKS IN EXPRESS:
// router.get('/path', middleware1, middleware2, controllerFn)
// Express runs them LEFT TO RIGHT.
// If middleware1 calls next() → middleware2 runs → then controllerFn.
// If middleware1 sends a response (e.g. 401) → chain STOPS, controller never runs.
// This is exactly how protect middleware blocks unauthenticated requests.

const express = require('express');
const { body } = require('express-validator');
const { registerUser, loginUser, getAllUsers, getUserById, getStaffMembers } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ---------------------------------------------------------------
// Validation rules
// ---------------------------------------------------------------
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email'),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

  body('role')
    .optional()
    .isIn(['student', 'staff', 'admin'])
    .withMessage('Role must be student, staff, or admin'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email'),

  body('password')
    .notEmpty().withMessage('Password is required'),
];

// ---------------------------------------------------------------
// PUBLIC ROUTES — no token required
// ---------------------------------------------------------------
// POST /api/users/register
router.post('/register', registerValidation, registerUser);

// POST /api/users/login
// New route: validates credentials, returns JWT token
router.post('/login', loginValidation, loginUser);

// ---------------------------------------------------------------
// PROTECTED ROUTES — valid JWT token required
// ---------------------------------------------------------------
// protect middleware runs first → if token invalid, returns 401
// if token valid → sets req.user → getAllUsers controller runs

// GET /api/users — now requires authentication
router.get('/', protect, getAllUsers);

// GET /api/users/staff — get staff & admins (must be before /:id)
router.get('/staff', protect, getStaffMembers);

// GET /api/users/:id — now requires authentication
router.get('/:id', protect, getUserById);

module.exports = router;
