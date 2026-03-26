const mongoose = require("mongoose");

const mentorStudentSchema = new mongoose.Schema(
  {
    // Reference to mentor (User with role: "mentor")
    mentorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Reference to student (User with role: "student")
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Status of the assignment
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "active"],
      default: "pending",
    },

    // Admin who assigned this mentor to the student
    assignedBy: {
      type: String,
      sparse: true,
    },

    // Date when assignment was made
    assignedDate: {
      type: Date,
      default: Date.now,
    },

    // Feedback or notes from mentor (optional)
    notes: {
      type: String,
      sparse: true,
    },

    // Approval date (when status changed to "active" or "approved")
    approvalDate: {
      type: Date,
      sparse: true,
    },
  },
  { timestamps: true }
);

// Ensure one-to-one mentor-student relationships
// (one mentor can have many students, but one student can only have one active mentor)
mentorStudentSchema.index({ mentorId: 1, studentId: 1 }, { unique: true });

// Index for querying mentor's students
mentorStudentSchema.index({ mentorId: 1, status: 1 });

// Index for querying student's mentor
mentorStudentSchema.index({ studentId: 1, status: 1 });

// Index for analytics queries
mentorStudentSchema.index({ status: 1 });

module.exports = mongoose.model("MentorStudent", mentorStudentSchema);
