// PURPOSE: Verifies JWT tokens for the Ticket Service's protected routes.

// KEY DIFFERENCE FROM USER SERVICE AUTH MIDDLEWARE:
// The User Service's auth middleware fetches the user from its OWN database
// to confirm the user still exists.

// The Ticket Service does NOT have a User model or access to the users DB.
// It only VERIFIES the token's signature using the shared JWT_SECRET.
// If the token is valid and not expired, it trusts the payload (id, role).

// Both services have the SAME JWT_SECRET in their .env files.
// This is what allows the Ticket Service to verify tokens issued by the User Service.

const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided. Please log in.',
    });
  }

  try {
    // Verify signature and expiry using the shared JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach decoded payload to req.user
    // decoded = { id: '...', role: 'student', name: '...', iat: ..., exp: ... }
    req.user = decoded;
    next();
  } catch (error) {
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
    return res.status(500).json({
      success: false,
      message: 'Authentication error.',
    });
  }
};

// Role-based authorization — same logic as user-service
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${roles.join(', ')}. Your role: ${req.user.role}`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
