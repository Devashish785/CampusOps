// models/Ticket.js — Ticket Service
//
// PURPOSE: Defines the structure of a Ticket document in MongoDB.
//
// WHAT IS A TICKET?
// In CampusOps, a "ticket" is a campus issue report submitted by a student.
// Example: "The projector in Room 101 is broken" is a ticket.
//
// RELATIONSHIP BETWEEN USER AND TICKET:
// A ticket has a "reportedBy" field that stores the MongoDB ObjectId of the
// user who created it. This is called a "reference" or "foreign key" (like SQL).
//
// IMPORTANT NOTE ON CROSS-SERVICE REFERENCES:
// In a microservices architecture, the Ticket Service and User Service are
// separate applications. The Ticket Service stores the USER'S ID but does NOT
// have access to the User model/collection directly.
// To get user details for a ticket, the Ticket Service would need to:
//   Option A: Call the User Service's API (HTTP request between services)
//   Option B: Store a copy of relevant user fields in the ticket (denormalization)
// For our current stage, we store the userId as a string reference.
// We will explain this trade-off to the teacher during the demo.

const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    // ---- title ----
    // Short summary of the issue (like an email subject line)
    title: {
      type: String,
      required: [true, 'Ticket title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },

    // ---- description ----
    // Detailed explanation of the problem
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },

    // ---- category ----
    // What type of facility issue is this?
    // enum restricts values to a predefined list.
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: [
          'classroom',
          'hostel',
          'laboratory',
          'cafeteria',
          'library',
          'sports',
          'sanitation',
          'electrical',
          'plumbing',
          'other',
        ],
        message: 'Invalid category',
      },
    },

    // ---- location ----
    // Where on campus is the issue?
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },

    // ---- priority ----
    // How urgent is this issue?
    // default is 'medium' — a sensible middle ground
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high', 'urgent'],
        message: 'Priority must be low, medium, high, or urgent',
      },
      default: 'medium',
    },

    // ---- status ----
    // Tracks the lifecycle of a ticket from open to resolved.
    // 'open'        → newly submitted, not yet reviewed
    // 'in_progress' → someone is working on it
    // 'resolved'    → issue has been fixed
    // 'closed'      → ticket closed (may be invalid or duplicate)
    status: {
      type: String,
      enum: {
        values: ['open', 'in_progress', 'resolved', 'closed'],
        message: 'Invalid status value',
      },
      default: 'open',
    },

    // ---- reportedBy ----
    // Stores the MongoDB ObjectId of the user who created this ticket.
    // type: mongoose.Schema.Types.ObjectId → stores a MongoDB ID (24-char hex string)
    // ref: 'User' → tells Mongoose this ID refers to the User model
    //              (used with .populate() if both models are in the same service,
    //               or handled via API call in a true microservices setup)
    // required: true → every ticket must have an author
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reporter user ID is required'],
    },

    // ---- assignedTo ----
    // Optional: Which staff/admin is handling this ticket?
    // null by default — not assigned when first created
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // ---- resolvedAt ----
    // Records the exact timestamp when the ticket was marked as resolved.
    // Useful for calculating average resolution time in analytics.
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// ---------------------------------------------------------------
// INDEX: Speed up frequent queries
// ---------------------------------------------------------------
// When students check "my tickets" or admins filter by status,
// MongoDB scans all documents. An index makes this much faster.
// Think of it like a book's index — jump directly to the right page.
ticketSchema.index({ status: 1 });         // filter tickets by status fast
ticketSchema.index({ reportedBy: 1 });     // get all tickets by a user fast
ticketSchema.index({ category: 1 });       // filter by category fast

module.exports = mongoose.model('Ticket', ticketSchema);
