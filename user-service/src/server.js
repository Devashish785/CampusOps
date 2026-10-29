// src/server.js — User Service Entry Point
//
// PURPOSE: This is the MAIN FILE that starts the User Service.
// When you run `node src/server.js`, Node.js executes this file.
//
// WHAT HAPPENS IN ORDER:
// 1. Load environment variables from .env file
// 2. Import required libraries
// 3. Create the Express application
// 4. Set up middleware (functions that process every request)
// 5. Register route handlers
// 6. Connect to MongoDB
// 7. Start listening for HTTP requests on a port
//
// WHAT IS EXPRESS?
// Express is a web framework for Node.js.
// It makes it easy to define routes and handle HTTP requests/responses.
// Without Express, we would use Node's built-in http module directly — much more verbose.
//
// WHAT IS MIDDLEWARE?
// Middleware is a function that runs between receiving a request and sending a response.
// Example: express.json() reads the raw request body and converts JSON text to a JS object.
//          cors() adds response headers that allow browsers from different origins to call our API.
// Middleware runs in the ORDER they are defined.

// ---- Step 1: Load environment variables ----
// dotenv reads the .env file and adds all KEY=VALUE pairs to process.env
// This MUST be the very first line, before importing anything else that uses process.env
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');

// ---- Step 2: Create the Express app ----
const app = express();

// ---- Step 3: Set up middleware ----

// cors() allows cross-origin requests.
// Later we will restrict this to only our frontend's URL.
// For development, we allow all origins.
app.use(cors());

// express.json() parses incoming requests with JSON payloads.
// Without this, req.body would be undefined when a client sends JSON.
app.use(express.json());

// ---- Step 4: Health Check Route ----
// This is the simplest possible API endpoint.
// Purpose: Verify the service is running without touching the database.
// Useful for load balancers and monitoring tools to check service health.
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'user-service',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

// ---- Step 5: Mount routes ----
// app.use('/api/users', userRoutes) means:
// Any request starting with /api/users is handled by userRoutes.
// Inside userRoutes, the paths are RELATIVE to /api/users.
// So router.post('/register') becomes POST /api/users/register
app.use('/api/users', userRoutes);

// ---- Step 6: Global 404 handler ----
// If no route above matched the request, this middleware catches it.
// The order matters: this must come AFTER all route definitions.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ---- Step 7: Global Error Handler ----
// Express's special 4-parameter middleware is the error handler.
// Any time next(error) is called from a route or middleware, it lands here.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[User Service] Unhandled error:', err.message);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
});

// ---- Step 8: Connect to MongoDB, then start listening ----
// We connect to the database FIRST.
// Only after a successful connection do we start accepting HTTP requests.
// This prevents requests from arriving before the DB is ready.
const PORT = process.env.PORT || 5001;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[User Service] Server running on port ${PORT}`);
    console.log(`[User Service] Health check: http://localhost:${PORT}/health`);
  });
});
