const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    clerkUserId: {
      type: String,
      required: true,
      index: true,
    },

    // 🔹 INPUT SNAPSHOT (VERY IMPORTANT FOR BI)
    cgpa: Number,
    attendance: Number,
    internships: Number,
    historyOfBacklogs: Number,
    aptitudeScore: Number,
    machineTestScore: Number,
    mockInterviewScore: Number,

    // optional (copied from profile at that time)
    stream: String,
    gender: String,
    hostel: Boolean,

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
      required: true,
    },
    result: {
      type: String,
      enum: ["Placed", "Not Placed"],
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Prediction", predictionSchema);


module.exports = mongoose.model("Prediction", predictionSchema);
