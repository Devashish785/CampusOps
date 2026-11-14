// middleware/auth.js — User Service
//
// PURPOSE: This middleware PROTECTS routes.
// It runs before controller functions on routes that require authentication.
//
// HOW JWT AUTHENTICATION WORKS (the full picture):
// ─────────────────────────────────────────────────
// STEP 1 — Login:
//   Client sends POST /api/users/login with { email, password }
//   Server checks credentials, then creates a JWT token and returns it.
//
// STEP 2 — Authenticated Request:
//   Client stores the token (in memory or localStorage).
//   For every protected request, client sends the token in the HTTP header:
//     Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
//
// STEP 3 — Verification (THIS FILE):
//   This middleware reads the Authorization header.
//   It decodes and verifies the token using the JWT_SECRET.
//   If valid, it attaches the decoded user info to req.user.
//   The next controller function then has access to req.user.id and req.user.role.
//
// WHAT IS A JWT (JSON Web Token)?
// A JWT is a string with 3 parts separated by dots:
//   HEADER.PAYLOAD.SIGNATURE
//   - Header: algorithm used (e.g. HS256)
//   - Payload: the data we stored (userId, role, expiry)
//   - Signature: a hash of header+payload using our secret key
// You can decode the header and payload (they're base64), but you CANNOT
// forge the signature without knowing the secret key.
//
// HOW DOES THE SERVER TRUST THE TOKEN?
// When we receive a token, jwt.verify() re-computes the expected signature
// using our JWT_SECRET and checks it against the token's signature.
// If they match → token is genuine and unmodified → we trust the payload.
// If they don't match → token was tampered with → reject it.

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ---------------------------------------------------------------
// protect — verifies JWT, blocks unauthenticated requests
// ---------------------------------------------------------------
const protect = async (req, res, next) => {
  let token;

  // JWT is sent in the Authorization header as: "Bearer <token>"
  // Check that the header exists and starts with "Bearer"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    // Extract just the token part (remove "Bearer " prefix)
    token = req.headers.authorization.split(' ')[1];
  }

  // If no token was found in the header, reject the request
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided. Please log in.',
    });
  }

  try {
    // jwt.verify() does TWO things:
    // 1. Checks the signature is valid (token wasn't tampered with)
    // 2. Checks the token hasn't expired
    // Returns the decoded payload if both pass
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // decoded looks like: { id: '64f3...', role: 'student', iat: ..., exp: ... }
    // iat = issued at (Unix timestamp), exp = expiry (Unix timestamp)

    // Fetch the actual user from DB to ensure they still exist and are active
    // .select('-password') excludes the password hash from the result
    const user = await User.findById(decoded.id).select('-password');

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Token is valid but user no longer exists or is deactivated.',
      });
    }

    // Attach the user object to req so downstream controllers can use it
    // e.g., in createTicket: req.user.id gives us the reporter's ID automatically
    req.user = user;
    next(); // proceed to the actual route controller
  } catch (error) {
    // jwt.verify() throws specific errors we can catch:
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please log in again.',
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired. Please log in again.',
      });
    }
    console.error('[protect middleware] Unexpected error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Authentication error.',
    });
  }
};

// ---------------------------------------------------------------
// authorize — restricts access to specific roles
// ---------------------------------------------------------------
// Usage: authorize('admin', 'staff')
// This is a "middleware factory" — it RETURNS a middleware function.
// We pass the allowed roles and it checks if req.user.role is in that list.
//
// Example in routes:
//   router.get('/admin/all', protect, authorize('admin'), getAllUsers)
//   This means: must be logged in AND must be an admin.
//
// protect always runs first (sets req.user), then authorize checks the role.
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This route requires one of these roles: ${roles.join(', ')}. Your role: ${req.user.role}`,
      });
    }
    next();
  };
};

// HTTP 401 vs 403 — important distinction:
// 401 Unauthorized → "I don't know who you are" (no token or bad token)
// 403 Forbidden    → "I know who you are, but you don't have permission"

module.exports = { protect, authorize };
