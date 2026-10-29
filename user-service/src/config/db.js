// config/db.js — User Service
//
// PURPOSE: This file is responsible for ONE thing only:
// connecting our User Service to the MongoDB database.
//
// WHY SEPARATE FILE?
// Instead of writing the database connection code in server.js,
// we isolate it here. If we ever change databases or connection
// settings, we only touch this file.
//
// HOW IT WORKS:
// Mongoose is an ODM (Object Data Modeling) library.
// It acts as a bridge between our JavaScript code and MongoDB.
// Without Mongoose, we would write raw MongoDB queries.
// With Mongoose, we write JavaScript objects and it handles the translation.

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // process.env.MONGO_URI reads the value from our .env file
    // This keeps our secret database URL out of the source code
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // If connection is successful, log the host name
    console.log(`[User Service] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, log the error and stop the process
    // process.exit(1) means "exit with an error code"
    // We exit because the service cannot work without a database
    console.error(`[User Service] MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
