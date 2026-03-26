const mongoose = require("mongoose");

const mockResultSchema = new mongoose.Schema(
  {
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MockResultBatch",
      index: true,
      required: true,
    },
    clerkUserId: {
      type: String,
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    collegeId: {
      type: String,
      required: true,
      index: true,
    },
    collegeEmail: {
      type: String,
    },
    name: {
      type: String,
    },
    branch: {
      type: String,
    },
    aptitudeScore: Number,
    machineTestScore: Number,
    mockInterviewScore: Number,
    totalScore: Number,
    mockDate: Date,
    status: {
      type: String,
      enum: [
        "matched",
        "unmatched",
        "needs_profile",
        "prediction_failed",
        "completed",
      ],
      default: "matched",
      index: true,
    },
    errorMessage: {
      type: String,
    },
    predictionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prediction",
    },
    probability: Number,
    result: {
      type: String,
    },
  },
  { timestamps: true }
);

mockResultSchema.index({ clerkUserId: 1, mockDate: -1 });
mockResultSchema.index({ batchId: 1, clerkUserId: 1 });

module.exports = mongoose.model("MockResult", mockResultSchema);
