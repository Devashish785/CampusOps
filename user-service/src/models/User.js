// PURPOSE: Defines the "shape" of a User document in MongoDB.

// A schema is the template that defines what information goes into each folder

// WHAT IS A MODEL?
// A Mongoose model is a class (a blueprint) built from a schema.
// We use the model to CREATE, READ, UPDATE, DELETE documents.
// mongoose.model('User', userSchema) creates a model named "User"

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Schema of user
const userSchema = new mongoose.Schema(
  // ---- name ----
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true, // removes whitespace from both ends of the string
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    
    // ---- email ----
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // unique: true  → no two users can share the same email
      lowercase: true, // lowercase → stores email in lowercase so "A@B.com" and "a@b.com" are the same
      trim: true, // removes whitespace from both ends of the string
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
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    // timestamps: true automatically adds two fields to every document:
    // - createdAt: when the document was first saved
    // - updatedAt: when the document was last modified
    timestamps: true,
  }
);


// PRE-SAVE HOOK: Hash the password before saving to MongoDB
// This is middleware that runs BEFORE .save() is called.
// If the password field was NOT modified (e.g. user only updated name),
// we skip hashing to avoid rehashing an already-hashed password.
userSchema.pre('save', async function () {
  // skip hashing if password field was not changed
  if (!this.isModified('password')) {
    return;
  }
  // bcrypt.genSalt(10): generates a random "salt" with cost factor 10
  const salt = await bcrypt.genSalt(10);
  // Replace plain-text password with the hashed version
  this.password = await bcrypt.hash(this.password, salt);
});


// Compare entered password with stored hash while login
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Export the model — "User" becomes the "users" collection in MongoDB
module.exports = mongoose.model('User', userSchema);