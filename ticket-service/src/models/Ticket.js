// PURPOSE: Defines the structure of a Ticket document in MongoDB.
// a "ticket" is a campus issue report submitted by a student.


// In a microservices architecture, the Ticket Service and User Service are
// separate applications. The Ticket Service stores the USER'S ID but does NOT
// have access to the User model/collection directly.
// To get user details for a ticket, the Ticket Service would need to:
//   Option A: Call the User Service's API
//   Option B: Store a copy of relevant user fields in the ticket
// For our current stage, we store the userId as a string reference.

const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    // ---- title(Short summary of the issue) ----
    title: {
      type: String,
      required: [true, 'Ticket title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },

    // ---- description(Detailed explanation of the problem) ----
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
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },

    // ---- priority(How urgent is this issue) ----
    priority: {
      // default is 'medium'
      type: String,
      enum: {
        values: ['low', 'medium', 'high', 'urgent'],
        message: 'Priority must be low, medium, high, or urgent',
      },
      default: 'medium',
    },

    // ---- status ----
    status: {
      type: String,
      enum: {
        values: ['open', 'in_progress', 'resolved', 'closed'],
        message: 'Invalid status value',
      },
      default: 'open',
    },

    // ---- reportedBy ----
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reporter user ID is required'],
    },

    // ---- assignedTo ----
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // not assigned when first created
    },

    // ---- resolvedAt ----
    // Records the exact timestamp when the ticket was marked as resolved.
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);


ticketSchema.index({ status: 1 });         // filter tickets by status fast
ticketSchema.index({ reportedBy: 1 });     // get all tickets by a user fast
ticketSchema.index({ category: 1 });       // filter by category fast

module.exports = mongoose.model('Ticket', ticketSchema);
