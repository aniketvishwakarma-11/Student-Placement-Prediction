const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    clerkUserId: {
      type: String,
      index: true,
    },
    recipientRole: {
      type: String,
      enum: ["student", "mentor", "tpo", "admin"],
      index: true,
    },
    type: {
      type: String,
      required: true,
    },
    title: {
      type: String,
    },
    message: {
      type: String,
    },
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MockResultBatch",
      index: true,
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ clerkUserId: 1, createdAt: -1 });
notificationSchema.index({ recipientRole: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
