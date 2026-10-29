// controllers/userController.js — User Service
//
// PURPOSE: Contains the actual logic for each API endpoint.
//
// WHAT IS A CONTROLLER?
// Think of it like a cashier at a counter.
// - The ROUTE is the counter sign ("User Registration Here")
// - The CONTROLLER is the cashier who actually processes your request
//
// WHY SEPARATE CONTROLLERS FROM ROUTES?
// Routes just say "when this URL is hit, call this function."
// Controllers contain the business logic.
// This separation makes the code easier to read, test, and maintain.
//
// WHAT IS req AND res?
// req (request)  → everything the client sent (body data, URL params, headers)
// res (response) → what we send back to the client (JSON data, status codes)
//
// HTTP STATUS CODES used here:
// 200 OK           → success, data returned
// 201 Created      → success, new resource was created
// 400 Bad Request  → client sent invalid data
// 404 Not Found    → the requested resource doesn't exist
// 409 Conflict     → duplicate resource (e.g. email already registered)
// 500 Internal Server Error → unexpected server-side failure

const User = require('../models/User');
const { validationResult } = require('express-validator');

// ---------------------------------------------------------------
// @desc    Register a new user
// @route   POST /api/users/register
// @access  Public (no authentication needed — it's a signup endpoint)
// ---------------------------------------------------------------
const registerUser = async (req, res) => {
  // Step 1: Check if there are any validation errors from express-validator
  // (These rules are defined in the route file and run before this controller)
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  // Step 2: Destructure the fields from req.body
  // req.body contains the JSON data the client sent in the request body
  const { name, email, password, role } = req.body;

  try {
    // Step 3: Check if a user with this email already exists
    // We check BEFORE creating to give a clear error message
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists',
      });
    }

    // Step 4: Create the new user document
    // Note: We pass the plain text password here.
    // The pre-save hook in User.js automatically hashes it before storing.
    const user = await User.create({ name, email, password, role });

    // Step 5: Return the created user, but WITHOUT the password field
    // user.toObject() converts the Mongoose document to a plain JS object
    // so we can delete the password field from the response
    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: userResponse,
    });
  } catch (error) {
    console.error('[registerUser] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error during registration',
    });
  }
};

// ---------------------------------------------------------------
// @desc    Get all users (safe — no passwords returned)
// @route   GET /api/users
// @access  Public for now (will require admin auth in future)
// ---------------------------------------------------------------
const getAllUsers = async (req, res) => {
  try {
    // .select('-password') explicitly excludes the password field from results
    // The '-' prefix means "exclude this field"
    // Even though select:false is set in the schema, being explicit is good practice
    const users = await User.find({ isActive: true }).select('-password');

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error('[getAllUsers] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching users',
    });
  }
};

// ---------------------------------------------------------------
// @desc    Get a single user by their MongoDB ID
// @route   GET /api/users/:id
// @access  Public for now
// ---------------------------------------------------------------
const getUserById = async (req, res) => {
  try {
    // req.params.id → the :id part of the URL
    // Example: GET /api/users/64f3a2b1c8e4d → id = "64f3a2b1c8e4d"
    const user = await User.findById(req.params.id).select('-password');

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    // If the ID format is invalid (not a valid MongoDB ObjectId), Mongoose throws
    // a CastError. We catch that specifically to give a better error message.
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format',
      });
    }
    console.error('[getUserById] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching user',
    });
  }
};

module.exports = { registerUser, getAllUsers, getUserById };
