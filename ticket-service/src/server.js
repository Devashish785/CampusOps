// src/server.js — Ticket Service Entry Point
//
// PURPOSE: Starts the Ticket Service as an INDEPENDENT Node.js process.
//
// KEY POINT FOR TEACHER DEMO:
// This file is structurally similar to the User Service's server.js,
// but it is a completely separate running process on a different port.
// In microservices architecture, each service is independently deployable.
// You could update, restart, or scale the Ticket Service without
// affecting the User Service at all.
//
// PORT SEPARATION:
// User Service   → Port 5001
// Ticket Service → Port 5002
// In production, an API Gateway (or NGINX) would sit in front of both
// and route requests to the appropriate service.

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const ticketRoutes = require('./routes/ticketRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'ticket-service',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

// Mount ticket routes
// All ticket endpoints begin with /api/tickets
app.use('/api/tickets', ticketRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[Ticket Service] Unhandled error:', err.message);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
});

// Connect to MongoDB first, then start listening
const PORT = process.env.PORT || 5002;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[Ticket Service] Server running on port ${PORT}`);
    console.log(`[Ticket Service] Health check: http://localhost:${PORT}/health`);
  });
});
