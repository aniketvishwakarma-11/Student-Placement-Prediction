const axios = require("axios");
const Prediction = require("../models/Prediction");
const User = require("../models/User");
const MockResult = require("../models/MockResult");
const MockResultBatch = require("../models/MockResultBatch");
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
      
      // 🔹 SOURCE TRACKING
      source: "manual",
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

    // 🔹 PREVENT CACHING - Force fresh data fetch
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    res.json(predictions);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch predictions" });
  }
};

// 🔹 GET /api/predict/latest - UNIFIED LATEST ENDPOINT
exports.getLatestResult = async (req, res) => {
  try {
    const clerkUserId = req.clerkUserId;
    console.log(`\n📍 GETLATESTRESULT CALLED - User: ${clerkUserId}`);

    // Get user
    const user = await User.findOne({ clerkUserId });
    if (!user) {
      console.log(`❌ User not found`);
      return res.status(404).json({ message: "User not found" });
    }
    console.log(`✅ User found: ${user.displayName || user.collegeEmail}`);

    // Helper function to check if profile is complete
    const isProfileComplete = (u) => {
      return (
        u &&
        u.cgpa !== undefined && u.cgpa !== null &&
        u.attendance !== undefined && u.attendance !== null &&
        u.internships !== undefined && u.internships !== null &&
        u.historyOfBacklogs !== undefined && u.historyOfBacklogs !== null
      );
    };

    // Helper function to build ML payload
    const buildMlPayload = (u, scores) => {
      const sscMarks = u.sscMarks;
      const hscMarks = u.isDiplomaStudent ? u.diplomaMarks : u.hscMarks;
      return {
        Age: u.age,
        Gender: u.gender,
        Stream: u.stream,
        Hostel: u.hostel ? 1 : 0,
        SSC_Percentage: sscMarks,
        HSC_Percentage: hscMarks,
        CGPA: u.cgpa,
        Attendance: u.attendance,
        Internships: u.internships,
        HistoryOfBacklogs: u.historyOfBacklogs,
        AptitudeScore: scores.aptitudeScore,
        MachineTestScore: scores.machineTestScore,
        MockInterviewScore: scores.mockInterviewScore,
      };
    };

    // FIRST: Get latest manual prediction
    const latestManualPrediction = await Prediction.findOne({
      clerkUserId,
      source: "manual"
    }).sort({ createdAt: -1 }).lean();

    // SECOND: Get latest mock result (ANY status)
    const latestMockResult = await MockResult.findOne({
      clerkUserId
    }).sort({ mockDate: -1 });

    // Track which one will be returned
    let resultToReturn = null;
    let sourceType = null;

    // If we have a completed mock result with prediction, use it
    if (latestMockResult?.status === "completed" && latestMockResult?.predictionId) {
      const mockPrediction = await Prediction.findById(latestMockResult.predictionId).lean();
      if (mockPrediction) {
        const manualTime = latestManualPrediction?.createdAt?.getTime() || 0;
        const mockTime = latestMockResult.mockDate?.getTime() || 0;
        
        console.log(`⏱️ TIME COMPARISON:`);
        console.log(`   Manual Created: ${latestManualPrediction?.createdAt} (${manualTime})`);
        console.log(`   Mock Date: ${latestMockResult.mockDate} (${mockTime})`);
        
        // Return mock if newer, otherwise return manual
        if (mockTime >= manualTime) {
          resultToReturn = mockPrediction;
          sourceType = "mock";
          console.log(`✅ DECISION: Using MOCK (newer)`);
        } else if (manualTime > 0) {
          resultToReturn = latestManualPrediction;
          sourceType = "manual";
          console.log(`✅ DECISION: Using MANUAL (newer)`);
        }
      }
    } else if (latestManualPrediction) {
      // No completed mock, use manual
      resultToReturn = latestManualPrediction;
      sourceType = "manual";
      console.log(`✅ DECISION: No completed mock, using MANUAL`);
    }

    // If we have a result, return it
    if (resultToReturn) {
      console.log(`📊 RETURNING EXISTING: Source=${sourceType}, PredictionId=${resultToReturn._id}`);
      console.log(`   📅 Created: ${resultToReturn.createdAt}`);
      console.log(`   🔢 Probability: ${resultToReturn.probability} → ${resultToReturn.result}`);
      console.log(`   🔗 mockResultId: ${resultToReturn.mockResultId || "NOT SET"}`);
      // 🔹 PREVENT CACHING - Force fresh data fetch
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
      return res.json({
        success: true,
        source: sourceType,
        data: resultToReturn
      });
    }

    // NO COMPLETED PREDICTION FOUND - Check if we can auto-predict
    console.log(`⏳ NO COMPLETED PREDICTION - Checking auto-predict eligibility...`);
    console.log(`   latestMockResult exists: ${!!latestMockResult}`);
    console.log(`   Profile complete: ${isProfileComplete(user)}`);
    
    if (latestMockResult && isProfileComplete(user)) {
      console.log(`🔄 AUTO-PREDICTING from latest mock batch...`);
      // Profile is now complete, try to generate prediction for this mock
      try {
        const mlPayload = buildMlPayload(user, {
          aptitudeScore: latestMockResult.aptitudeScore,
          machineTestScore: latestMockResult.machineTestScore,
          mockInterviewScore: latestMockResult.mockInterviewScore,
        });

        const mlResponse = await axios.post(
          `${process.env.ML_SERVICE_URL}/predict`,
          mlPayload,
          { timeout: 30000 }
        );

        const { probability, academic_probability, mock_probability, result } = mlResponse.data;

        // Create prediction with source: "mock"
        const newPrediction = await Prediction.create({
          clerkUserId,
          cgpa: user.cgpa,
          attendance: user.attendance,
          internships: user.internships,
          historyOfBacklogs: user.historyOfBacklogs,
          aptitudeScore: latestMockResult.aptitudeScore,
          machineTestScore: latestMockResult.machineTestScore,
          mockInterviewScore: latestMockResult.mockInterviewScore,
          stream: user.stream,
          gender: user.gender,
          hostel: user.hostel,
          predictionMode: "full",
          probability,
          academic_probability,
          mock_probability,
          result,
          source: "mock",
          batchId: latestMockResult.batchId,
          mockResultId: latestMockResult._id,
        });

        // Update MockResult with prediction ID
        await MockResult.findByIdAndUpdate(latestMockResult._id, {
          predictionId: newPrediction._id,
          status: "completed",
          probability,
          result,
        });

        console.log(`✅ AUTO-PREDICTION SUCCESS: ${newPrediction._id}, Result=${result}, Probability=${probability}%`);
        // 🔹 PREVENT CACHING - Force fresh data fetch
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        return res.json({
          success: true,
          source: "mock",
          autoGenerated: true,
          message: "Prediction auto-generated from latest mock batch",
          data: newPrediction,
          mockResultId: latestMockResult._id
        });
      } catch (err) {
        console.error("❌ AUTO-PREDICTION FAILED:", {
          message: err.message,
          mlError: err.response?.data,
          mockResultId: latestMockResult._id,
          timestamp: new Date().toISOString()
        });
        return res.status(400).json({
          message: "Could not generate prediction for latest mock result",
          error: err.response?.data?.message || err.message,
          status: err.response?.status
        });
      }
    }

    // No predictions and no mock to create from
    console.log(`❌ NO DATA: latestMockResult=${!!latestMockResult}, profileComplete=${isProfileComplete(user)}`);
    return res.status(404).json({
      message: "No predictions found. Complete your profile and ask TPO to upload mock results."
    });
  } catch (err) {
    console.error("❌ LATEST RESULT ERROR:", {
      message: err.message,
      stack: err.stack,
      timestamp: new Date().toISOString()
    });
    res.status(500).json({ 
      message: "Failed to fetch latest result",
      error: process.env.NODE_ENV === "development" ? err.message : undefined
    });
  }
};
