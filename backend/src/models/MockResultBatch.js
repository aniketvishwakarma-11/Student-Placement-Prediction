const mongoose = require("mongoose");

const mockResultBatchSchema = new mongoose.Schema(
  {
    uploadedBy: {
      type: String,
      required: true,
      index: true,
    },
    mockDate: {
      type: Date,
      required: true,
    },
    sourceFileName: {
      type: String,
    },
    totalRows: {
      type: Number,
      default: 0,
    },
    matchedCount: {
      type: Number,
      default: 0,
    },
    unmatchedCount: {
      type: Number,
      default: 0,
    },
    failedCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["processing", "completed", "failed"],
      default: "processing",
      index: true,
    },
    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

mockResultBatchSchema.index({ createdAt: -1 });

module.exports = mongoose.model("MockResultBatch", mockResultBatchSchema);
