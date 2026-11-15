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

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// ---------------------------------------------------------------
// HELPER: Generate a JWT token for a given user
// ---------------------------------------------------------------
// WHY A HELPER FUNCTION?
// Both register and login need to issue a token.
// Instead of duplicating the jwt.sign() call, we centralise it here.
//
// jwt.sign(payload, secret, options):
//   payload → data to store inside the token (kept small — no sensitive data!)
//   secret  → our JWT_SECRET from .env (used to sign the token)
//   options → e.g. expiresIn: '7d' means token is valid for 7 days
//
// The token is NOT stored in the database — it's stateless.
// The server just verifies signatures. No session table needed.
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,       // MongoDB ObjectId — identifies the user
      role: user.role,    // 'student' | 'staff' | 'admin' — used for authorization
      name: user.name,    // convenient to have in the token for display
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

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

    // Step 5: Generate a JWT token for the newly registered user
    // We issue a token immediately so they don't have to log in separately after registering
    const token = generateToken(user);

    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,           // ← NEW: client stores this and sends it with future requests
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
// @desc    Login user — verify credentials and return JWT
// @route   POST /api/users/login
// @access  Public (everyone needs to be able to log in)
// ---------------------------------------------------------------
//
// HOW LOGIN WORKS STEP BY STEP:
// 1. Client sends { email, password } in the request body
// 2. We find the user by email in the database
// 3. We compare the sent password against the stored bcrypt hash
//    (bcrypt.compare does this — it hashes the sent password with the
//     same salt and checks if the result matches the stored hash)
// 4. If credentials are valid → generate a JWT token and return it
// 5. Client stores the token and sends it in the Authorization header
//    for all future requests that need authentication
//
// SECURITY NOTE:
// When the user is not found OR the password is wrong, we return the
// SAME generic error message: "Invalid email or password"
// This prevents "user enumeration attacks" where an attacker probes
// whether a specific email address has an account.
const loginUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  const { email, password } = req.body;

  try {
    // Find the user by email
    // .select('+password') is required because we set select:false on the
    // password field in the schema — it's excluded by default for safety.
    // We explicitly include it HERE because we need it to verify the password.
    const user = await User.findOne({ email }).select('+password');

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Compare the plain-text password with the stored hash
    // user.comparePassword() is the custom method we defined in User.js
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Credentials are valid — generate and return a token
    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('[loginUser] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error during login',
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

// ---------------------------------------------------------------
// @desc    Get all staff & admin users (for assignment dropdown)
// @route   GET /api/users/staff
// @access  Protected
// ---------------------------------------------------------------
const getStaffMembers = async (req, res) => {
  try {
    const staff = await User.find({
      role: { $in: ['staff', 'admin'] },
      isActive: true,
    }).select('name email role');

    return res.status(200).json({
      success: true,
      count: staff.length,
      data: staff,
    });
  } catch (error) {
    console.error('[getStaffMembers] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching staff',
    });
  }
};

module.exports = { registerUser, loginUser, getAllUsers, getUserById, getStaffMembers };
