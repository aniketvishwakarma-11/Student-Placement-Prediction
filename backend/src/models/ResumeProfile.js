// models/ResumeProfile.js

const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    // ✅ FIXED: use String (same as Prediction schema)
    clerkUserId: {
      type: String,
      required: true,
      index: true,
    },

    skills: {
      type: [String],
      default: [],
    },

    projects: {
      type: Number,
      default: 0,
    },

    internships: {
      type: Number,
      default: 0,
    },

    ssc_percentage: Number,
    hsc_percentage: Number,
    cgpa: Number,

    stream: String,

    atsScore: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ResumeProfile", resumeSchema);