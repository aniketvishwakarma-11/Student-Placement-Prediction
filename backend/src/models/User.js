const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    clerkUserId: {
      type: String,
      required: true,
      unique: true,
    },

    role: {
      type: String,
      enum: ["student", "tpo", "mentor", "admin"],
      required: true,
    },

    profileCompleted: {
      type: Boolean,
      default: false,
    },

    // 👥 Mentor-specific field (only populated if role === "mentor")
    mentorName: {
      type: String,
      sparse: true,
    },

    displayName: {
      type: String,
      trim: true,
      sparse: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
    },

    // 🔐 Account status (for admin to deactivate accounts)
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    // 👤 Admin who created this account (tracks who set up the user)
    createdBy: {
      type: String,
      sparse: true,
    },

    age: {
      type: Number,
    },

    gender: {
      type: String,
      enum: ["Male", "Female"],
    },

    stream: {
      type: String,
    },

    hostel: {
      type: Boolean,
    },
    // ⭐ NEW FIELDS

    isDiplomaStudent: {
      type: Boolean,
      default: false,
    },

    sscMarks: {
      type: Number,
    },

    hscMarks: {
      type: Number,
    },

    diplomaMarks: {
      type: Number,
    },

    // 🎓 Academic Profile Data (collected once during profile setup)
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
    },

    attendance: {
      type: Number,
      min: 0,
      max: 100,
    },

    internships: {
      type: Number,
      min: 0,
      max: 10,
    },

    historyOfBacklogs: {
      type: Number,
      min: 0,
      max: 20,
    },

    collegeEmail: {
      type: String,
      match: /@pvppcoe\.ac\.in$/,
      sparse: true,
    },

    // 👨‍🏫 Student's assigned mentor (for student role only)
    assignedMentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      sparse: true,
    },
  },
  { timestamps: true }
);

// 📊 Indexes for frequent queries
userSchema.index({ role: 1 });
userSchema.index({ status: 1 });
userSchema.index({ role: 1, status: 1 }); // Compound index for role+status queries

module.exports = mongoose.model("User", userSchema);
