// const mongoose = require("mongoose");

// const predictionSchema = new mongoose.Schema(
//   {
//     clerkUserId: {
//       type: String,
//       required: true,
//       index: true,
//     },

//     // 🔹 INPUT SNAPSHOT (VERY IMPORTANT FOR BI)
//     cgpa: Number,
//     attendance: Number,
//     internships: Number,
//     historyOfBacklogs: Number,
//     aptitudeScore: Number,
//     machineTestScore: Number,
//     mockInterviewScore: Number,

//     // optional (copied from profile at that time)
//     stream: String,
//     gender: String,
//     hostel: Boolean,

//     // 🔹 ML OUTPUT
//     probability: {
//       type: Number,
//       required: true,
//     },
//     academic_probability: {
//       type: Number,
//       required: true,
//     },
//     mock_probability: {
//       type: Number,
//       required: true,
//     },
//     result: {
//       type: String,
//       enum: ["Placed", "Not Placed"],
//       required: true,
//     },
//   },
//   { timestamps: true }
// );

// module.exports = mongoose.model("Prediction", predictionSchema);


// module.exports = mongoose.model("Prediction", predictionSchema);


const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    clerkUserId: {
      type: String,
      required: true,
      index: true,
    },

    // 🔹 INPUT SNAPSHOT
    cgpa: Number,
    attendance: Number,
    internships: Number,
    historyOfBacklogs: Number,

    aptitudeScore: Number,
    machineTestScore: Number,
    mockInterviewScore: Number,

    // copied from profile
    stream: String,
    gender: String,
    hostel: Boolean,

    // 🔹 Prediction type
    predictionMode: {
      type: String,
      enum: ["full", "academic-only"],
      required: true,
    },

    // 🔹 ML OUTPUT
    probability: {
      type: Number,
      required: true,
    },

    academic_probability: {
      type: Number,
      required: true,
    },

    mock_probability: {
      type: Number,
      default: null,
    },

    result: {
      type: String,
      enum: ["Placed", "Not Placed"],
      required: true,
    },

    // 🔹 SOURCE TRACKING
    source: {
      type: String,
      enum: ["manual", "mock"],
      default: "manual",
      index: true,
    },

    // 🔹 MOCK RESULT LINKAGE
    mockResultId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MockResult",
      default: null,
    },

    // 🔹 BATCH REFERENCE FOR MOCK PREDICTIONS
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MockResultBatch",
      default: null,
    },
  },
  { timestamps: true }
);

// Index for efficient querying of latest predictions by source
predictionSchema.index({ clerkUserId: 1, source: 1, createdAt: -1 });
predictionSchema.index({ clerkUserId: 1, createdAt: -1 });

module.exports = mongoose.model("Prediction", predictionSchema);