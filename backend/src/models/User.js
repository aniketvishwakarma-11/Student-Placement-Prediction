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
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
