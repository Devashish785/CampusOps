// models/User.js — User Service
//
// PURPOSE: Defines the "shape" of a User document in MongoDB.
//
// WHAT IS A SCHEMA?
// Think of MongoDB as a filing cabinet and a "collection" as one drawer.
// A schema is the template that defines what information goes into each
// folder inside that drawer.
// Example: Every user folder must have a name, email, and password.
//
// WHAT IS MONGOOSE?
// Mongoose lets us define schemas in JavaScript and enforces rules
// (like "email must be unique" or "role must be one of these values")
// before data is saved to MongoDB.
//
// WHAT IS A MODEL?
// A Mongoose model is a class (a blueprint) built from a schema.
// We use the model to CREATE, READ, UPDATE, DELETE documents.
// mongoose.model('User', userSchema) creates a model named "User"
// which talks to the "users" collection in MongoDB (Mongoose auto-pluralises).

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define the schema — the structure of a User document
const userSchema = new mongoose.Schema(
  {
    // ---- name ----
    // type: String  → must be text
    // required      → cannot be empty
    // trim          → removes accidental leading/trailing spaces
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },

    // ---- email ----
    // unique: true  → no two users can share the same email
    // lowercase     → stores email in lowercase so "A@B.com" and "a@b.com" are the same
    // match         → validates the email format using a regular expression
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email address',
      ],
    },

    // ---- password ----
    // We store a HASHED password, never the plain text.
    // Hashing is a one-way operation: "password123" → "$2a$10$xyz..."
    // Even if the database is stolen, attackers cannot reverse the hash.
    // select: false means password is NOT returned in queries by default.
    // This is a safety measure — we never accidentally send the hash to a client.
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // ← IMPORTANT: excluded from query results by default
    },

    // ---- role ----
    // enum restricts the value to one of these specific strings.
    // This prevents invalid roles like "superuser" or "hacker".
    // Default is 'student' — a newly registered user is a student.
    role: {
      type: String,
      enum: {
        values: ['student', 'staff', 'admin'],
        message: 'Role must be student, staff, or admin',
      },
      default: 'student',
    },

    // ---- isActive ----
    // Allows admins to deactivate an account without deleting it.
    // Soft-deletion is a better practice than hard-deleting records.
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    // timestamps: true automatically adds two fields to every document:
    // - createdAt: when the document was first saved
    // - updatedAt: when the document was last modified
    // We don't need to define these manually.
    timestamps: true,
  }
);

// ---------------------------------------------------------------
// PRE-SAVE HOOK: Hash the password before saving to MongoDB
// ---------------------------------------------------------------
// This is middleware that runs BEFORE .save() is called.
// If the password field was NOT modified (e.g. user only updated name),
// we skip hashing to avoid rehashing an already-hashed password.
// Using async pre-save hook WITHOUT calling next() manually.
// In modern Mongoose (6+), when the hook is async, Mongoose automatically
// handles the "next" call when the promise resolves. Calling next() manually
// in an async hook causes "next is not a function" errors.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return; // skip hashing if password field was not changed
  }
  // bcrypt.genSalt(10): generates a random "salt" with cost factor 10
  const salt = await bcrypt.genSalt(10);
  // Replace plain-text password with the hashed version
  this.password = await bcrypt.hash(this.password, salt);
});

// ---------------------------------------------------------------
// INSTANCE METHOD: Compare entered password with stored hash
// ---------------------------------------------------------------
// We add a custom method to every User document.
// Usage: const isMatch = await user.comparePassword('enteredPassword');
// We'll use this in the login endpoint later.
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Export the model — "User" becomes the "users" collection in MongoDB
module.exports = mongoose.model('User', userSchema);
