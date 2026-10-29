// routes/userRoutes.js — User Service
//
// PURPOSE: Maps HTTP methods + URL paths → controller functions.
//
// WHAT IS A ROUTE?
// A route is a contract: "If a client sends a POST request to /api/users/register,
// run the registerUser function."
//
// WHY USE express-validator HERE?
// We add validation middleware directly in the route definition.
// These validators run BEFORE the controller function.
// If they fail, the controller reads the errors and returns a 400 response.
// This is "input sanitisation" — we never trust client data blindly.

const express = require('express');
const { body } = require('express-validator');
const { registerUser, getAllUsers, getUserById } = require('../controllers/userController');

// express.Router() creates a mini-application capable of handling routes.
// We mount this router on /api/users in server.js.
// So a route defined as router.get('/') becomes GET /api/users/
const router = express.Router();

// ---------------------------------------------------------------
// Validation rules for user registration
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
    .optional()                              // role is optional — defaults to 'student'
    .isIn(['student', 'staff', 'admin'])
    .withMessage('Role must be student, staff, or admin'),
];

// ---------------------------------------------------------------
// Route Definitions
// ---------------------------------------------------------------

// POST /api/users/register → validate → registerUser controller
router.post('/register', registerValidation, registerUser);

// GET /api/users → getAllUsers controller
router.get('/', getAllUsers);

// GET /api/users/:id → getUserById controller
// :id is a URL parameter — it captures whatever is after /api/users/
router.get('/:id', getUserById);

module.exports = router;
