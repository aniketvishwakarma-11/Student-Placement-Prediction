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
      enum: ["student", "tpo"],
      required: true,
    },

    profileCompleted: {
      type: Boolean,
      default: false,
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
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
