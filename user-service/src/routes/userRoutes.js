// router.get('/path', middleware1, middleware2, controllerFn)
// Express runs them LEFT TO RIGHT.
// If middleware1 calls next() → middleware2 runs → then controllerFn.
// If middleware1 sends a response (e.g. 401) → chain STOPS, controller never runs.

const express = require('express');
const { body } = require('express-validator');
const { registerUser, loginUser, getAllUsers, getUserById, getStaffMembers } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();


//--------------Validation Middleware-------------------------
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

// ----API for register--------
router.post('/register', registerValidation, registerUser);

// ----API for login--------
router.post('/login', loginValidation, loginUser);

// ---------------------------------------------------------------
// PROTECTED ROUTES — valid JWT token required
// ---------------------------------------------------------------
// protect middleware runs first → if token invalid, returns 401
// if token valid → sets req.user → getAllUsers controller runs

//----------------API for getting all users------------
router.get('/', protect, getAllUsers);

//----------------API for getting all staff members------------
router.get('/staff', protect, getStaffMembers);

//---------------API for getting a single user by ID------------
router.get('/:id', protect, getUserById);

module.exports = router;
