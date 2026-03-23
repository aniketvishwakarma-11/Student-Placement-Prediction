const mongoose = require("mongoose");

const studentOpportunitySchema = new mongoose.Schema(
  {
    // ✅ RELATIONSHIPS
    clerkUserId: {
      type: String,
      required: true,
      index: true,
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    // ✅ ELIGIBILITY STATUS
    isEligible: {
      type: Boolean,
      required: true,
      index: true,
    },

    // 📝 MATCH DETAILS (For debugging/analytics)
    matchReasons: {
      type: Map,
      of: Boolean,
      default: {},
    },

    // 🕐 TIMESTAMPS
    matchedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// ✅ COMPOUND INDEX for fast lookups
studentOpportunitySchema.index({ clerkUserId: 1, companyId: 1 }, { unique: true });

module.exports = mongoose.model("StudentOpportunity", studentOpportunitySchema);
