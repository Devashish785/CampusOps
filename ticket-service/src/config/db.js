// config/db.js — Ticket Service
//
// PURPOSE: Connects the Ticket Service to MongoDB.
// This is identical in structure to the User Service's db.js,
// but it is a SEPARATE file because this is a separate service.
//
// In a true microservices deployment, each service has its own
// database connection. They are independent processes.
// The Ticket Service does not borrow the User Service's connection.

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[Ticket Service] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Ticket Service] MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
