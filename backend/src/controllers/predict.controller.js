const axios = require("axios");
const Prediction = require("../models/Prediction");
const User = require("../models/User");
require("dotenv").config();

// exports.predictPlacement = async (req, res) => {
//   try {
//     const clerkUserId = req.clerkUserId;

//     // 1️⃣ Get user profile data
//     const user = await User.findOne({ clerkUserId });

//     if (!user || user.role !== "student") {
//       return res.status(403).json({ message: "Only students can predict" });
//     }

//     // 2️⃣ Get SSC/HSC from DB
//     const sscMarks = user.sscMarks;
//     const hscMarks = user.isDiplomaStudent
//       ? user.diplomaMarks
//       : user.hscMarks;

//     // 3️⃣ Build ML payload
//     const mlPayload = {
//       Age: user.age,
//       Gender: user.gender,
//       Stream: user.stream,
//       Hostel: user.hostel ? 1 : 0,

//       SSC_Percentage: sscMarks,
//       HSC_Percentage: hscMarks,

//       CGPA: req.body.cgpa,
//       Attendance: req.body.attendance,
//       Internships: req.body.internships,
//       HistoryOfBacklogs: req.body.historyOfBacklogs,
//       AptitudeScore: req.body.aptitudeScore,
//       MachineTestScore: req.body.machineTestScore,
//       MockInterviewScore: req.body.mockInterviewScore,
//     };

//     try {
//       // 4️⃣ Call ML service
//       const mlResponse = await axios.post(
//         `${process.env.ML_SERVICE_URL}/predict`,
//         mlPayload,
//         { timeout: 30000 }
//       );

//       const {
//         probability,
//         academic_probability,
//         mock_probability,
//         result,
//       } = mlResponse.data;

//       // 5️⃣ Store prediction
//       const prediction = await Prediction.create({
//         clerkUserId,

//         // INPUT SNAPSHOT
//         cgpa: req.body.cgpa,
//         attendance: req.body.attendance,
//         internships: req.body.internships,
//         historyOfBacklogs: req.body.historyOfBacklogs,
//         aptitudeScore: req.body.aptitudeScore,
//         machineTestScore: req.body.machineTestScore,
//         mockInterviewScore: req.body.mockInterviewScore,

//         // Profile data snapshot
//         stream: user.stream,
//         gender: user.gender,
//         hostel: user.hostel,

//         // OUTPUT
//         probability,
//         academic_probability,
//         mock_probability,
//         result,
//       });

//       res.json(prediction);
//     } catch (err) {
//       console.log("ML sleeping, retrying..");
//       console.error(err.response?.data || err);
//       res.status(500).json({ message: "ML service unavailable" });
//     }
//   } catch (error) {
//     console.error("PREDICTION ERROR:");
//     console.error(error.response?.data || error);
//     res.status(500).json({ message: "Prediction failed" });
//   }
// };

exports.predictPlacement = async (req, res) => {
  try {
    const clerkUserId = req.clerkUserId;
    const aptitudeScore = Number(req.body.aptitudeScore);
    const machineTestScore = Number(req.body.machineTestScore);
    const mockInterviewScore = Number(req.body.mockInterviewScore);

    const user = await User.findOne({ clerkUserId });

    if (!user || user.role !== "student") {
      return res.status(403).json({ message: "Only students can predict" });
    }

    // 🔍 Validate profile data is complete (collected from profile page)
    if (
      !user.cgpa ||
      user.cgpa === null ||
      !user.attendance ||
      user.attendance === null ||
      user.internships === undefined ||
      user.internships === null ||
      user.historyOfBacklogs === undefined ||
      user.historyOfBacklogs === null
    ) {
      return res.status(400).json({
        message: "Profile completion required. Please complete your profile with CGPA, Attendance, Internships, and Backlogs before predicting.",
      });
    }

    const sscMarks = user.sscMarks;
    const hscMarks = user.isDiplomaStudent
      ? user.diplomaMarks
      : user.hscMarks;

    if (
      Number.isNaN(aptitudeScore) ||
      aptitudeScore < 0 ||
      aptitudeScore > 30 ||
      Number.isNaN(machineTestScore) ||
      machineTestScore < 0 ||
      machineTestScore > 10 ||
      Number.isNaN(mockInterviewScore) ||
      mockInterviewScore < 0 ||
      mockInterviewScore > 100
    ) {
      return res.status(400).json({
        message:
          "Invalid assessment scores. Aptitude must be 0-30, Machine Test must be 0-10, and Mock Interview must be 0-100.",
      });
    }

    const mlPayload = {
      Age: user.age,
      Gender: user.gender,
      Stream: user.stream,
      Hostel: user.hostel ? 1 : 0,

      SSC_Percentage: sscMarks,
      HSC_Percentage: hscMarks,

      // 📌 Profile data is source of truth (from DB, not request body)
      CGPA: user.cgpa,
      Attendance: user.attendance,
      Internships: user.internships,
      HistoryOfBacklogs: user.historyOfBacklogs,

      // Mock scores from request body
      AptitudeScore: aptitudeScore,
      MachineTestScore: machineTestScore,
      MockInterviewScore: mockInterviewScore,
    };

    const mlResponse = await axios.post(
      `${process.env.ML_SERVICE_URL}/predict`,
      mlPayload,
      { timeout: 30000 }
    );

    const {
      probability,
      academic_probability,
      mock_probability,
      result,
    } = mlResponse.data;

    const prediction = await Prediction.create({
      clerkUserId,

      // Profile data snapshot (from DB)
      cgpa: user.cgpa,
      attendance: user.attendance,
      internships: user.internships,
      historyOfBacklogs: user.historyOfBacklogs,

      // Mock score snapshot (from request)
      aptitudeScore,
      machineTestScore,
      mockInterviewScore,

      // Profile snapshot
      stream: user.stream,
      gender: user.gender,
      hostel: user.hostel,

      predictionMode: "full",

      // Prediction output
      probability,
      academic_probability,
      mock_probability,
      result,
    });

    res.json(prediction);

  } catch (error) {
    console.error("PREDICTION ERROR:");
    console.error(error.response?.data || error);
    res.status(500).json({ message: "Prediction failed" });
  }
};

// 🔹 GET /api/predict
exports.getPredictions = async (req, res) => {
  try {
    const predictions = await Prediction.find({
      clerkUserId: req.clerkUserId,
    }).sort({ createdAt: -1 });

    res.json(predictions);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch predictions" });
  }
};
