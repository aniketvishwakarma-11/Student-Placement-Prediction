const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    // ✅ BASIC COMPANY INFO
    name: {
      type: String,
      required: true,
      trim: true,
    },

    visitDate: {
      type: Date,
      required: true,
    },

    // ❌ OPTIONAL FIELDS
    salary: {
      type: Number,
      default: null,
    },

    description: {
      type: String,
      default: null,
    },

    website: {
      type: String,
      default: null,
    },

    contactEmail: {
      type: String,
      default: null,
    },

    // ✅ ELIGIBILITY CRITERIA
    eligibilityCriteria: {
      cgpaMin: {
        type: Number,
        default: 0,
      },

      cgpaMax: {
        type: Number,
        default: 10,
      },

      // 📚 ACADEMIC PERCENTAGE FILTERS (OPTIONAL)
      sscMin: {
        type: Number,
        default: null,
      },

      hscMin: {
        type: Number,
        default: null,
      },

      // 🏫 STREAM ELIGIBILITY
      streams: {
        type: [String],
        enum: ["CS", "IT", "MECHATRONICS", "AIML", "ECS"],
        default: ["CS", "IT", "MECHATRONICS", "AIML", "ECS"],
      },

      // 📊 ATTENDANCE & BACKLOGS
      attendanceMin: {
        type: Number,
        default: 0,
      },

      maxBacklogsAllowed: {
        type: Number,
        default: 0,
      },

      // 💼 INTERNSHIP REQUIREMENT
      minInternships: {
        type: Number,
        default: 0,
      },
    },

    // ✅ STATUS & METADATA
    status: {
      type: String,
      enum: ["active", "closed", "archived"],
      default: "active",
    },

    createdBy: {
      type: String,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Company", companySchema);
