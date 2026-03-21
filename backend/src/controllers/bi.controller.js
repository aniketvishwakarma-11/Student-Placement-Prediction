const Prediction = require("../models/Prediction");
const User = require("../models/User");
const { clerkClient } = require("@clerk/clerk-sdk-node");

/* ================================
   1️⃣ OVERVIEW API
   GET /api/bi/overview
================================ */
exports.getOverview = async (req, res) => {
  try {
    const totalPredictions = await Prediction.countDocuments();
    const placed = await Prediction.countDocuments({ result: "Placed" });

    const placementRate =
      totalPredictions === 0
        ? 0
        : Math.round((placed / totalPredictions) * 100);

    res.json({
      totalPredictions,
      placed,
      placementRate,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to load overview" });
  }
};

/* ================================
   2️⃣ STREAM-WISE PLACEMENT
   GET /api/bi/stream-wise
================================ */
exports.getStreamWise = async (req, res) => {
  try {
    const data = await Prediction.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "clerkUserId",
          foreignField: "clerkUserId",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $group: {
          _id: "$user.stream",
          total: { $sum: 1 },
          placed: {
            $sum: {
              $cond: [{ $eq: ["$result", "Placed"] }, 1, 0],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          stream: "$_id",
          total: 1,
          placed: 1,
        },
      },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to load stream data" });
  }
};

/* ================================
   3️⃣ TIMELINE (DATE-WISE)
   GET /api/bi/timeline
   ✅ TIMEZONE FIX INCLUDED
================================ */
exports.getTimeline = async (req, res) => {
  try {
    const timeline = await Prediction.aggregate([
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Kolkata", // 🔥 FIX
            },
          },
          placed: {
            $sum: {
              $cond: [{ $eq: ["$result", "Placed"] }, 1, 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(
      timeline.map((t) => ({
        date: t._id,
        placed: t.placed,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: "Failed to load timeline" });
  }
};

/* ================================
   4️⃣ PROBABILITY DISTRIBUTION
   GET /api/bi/probability-distribution
================================ */
exports.getProbabilityDistribution = async (req, res) => {
  try {
    const buckets = [
      { range: "0-10", min: 0, max: 0.1 },
      { range: "10-20", min: 0.1, max: 0.2 },
      { range: "20-30", min: 0.2, max: 0.3 },
      { range: "30-40", min: 0.3, max: 0.4 },
      { range: "40-50", min: 0.4, max: 0.5 },
      { range: "50-60", min: 0.5, max: 0.6 },
      { range: "60-70", min: 0.6, max: 0.7 },
      { range: "70-80", min: 0.7, max: 0.8 },
      { range: "80-90", min: 0.8, max: 0.9 },
      { range: "90-100", min: 0.9, max: 1 },
    ];

    const predictions = await Prediction.find({}, { probability: 1 });

    const distribution = buckets.map((b) => ({
      range: b.range,
      count: predictions.filter(
        (p) => p.probability >= b.min && p.probability < b.max
      ).length,
    }));

    res.json(distribution);
  } catch (err) {
    res.status(500).json({ message: "Failed to load distribution" });
  }
};

/* ================================
   5️⃣ DEMOGRAPHICS - GENDER
   GET /api/bi/demographics-gender
================================ */
exports.getDemographicsGender = async (req, res) => {
  try {
    const data = await Prediction.aggregate([
      {
        $group: {
          _id: "$gender",
          total: { $sum: 1 },
          placed: {
            $sum: {
              $cond: [{ $eq: ["$result", "Placed"] }, 1, 0],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          gender: "$_id",
          total: 1,
          placed: 1,
          placementRate: {
            $cond: [
              { $eq: ["$total", 0] },
              0,
              { $round: [{ $multiply: [{ $divide: ["$placed", "$total"] }, 100] }, 2] },
            ],
          },
        },
      },
      { $sort: { gender: 1 } },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to load demographics-gender" });
  }
};

/* ================================
   6️⃣ DEMOGRAPHICS - HOSTEL
   GET /api/bi/demographics-hostel
================================ */
exports.getDemographicsHostel = async (req, res) => {
  try {
    const data = await Prediction.aggregate([
      {
        $group: {
          _id: "$hostel",
          total: { $sum: 1 },
          placed: {
            $sum: {
              $cond: [{ $eq: ["$result", "Placed"] }, 1, 0],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          hostel: { $cond: ["$_id", "Yes", "No"] },
          total: 1,
          placed: 1,
          placementRate: {
            $cond: [
              { $eq: ["$total", 0] },
              0,
              { $round: [{ $multiply: [{ $divide: ["$placed", "$total"] }, 100] }, 2] },
            ],
          },
        },
      },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to load demographics-hostel" });
  }
};

/* ================================
   7️⃣ ACADEMIC DISTRIBUTION (CGPA BUCKETS)
   GET /api/bi/academic-distribution
================================ */
exports.getAcademicDistribution = async (req, res) => {
  try {
    const predictions = await Prediction.find({}, { cgpa: 1, result: 1 });

    const buckets = [
      { range: "9.0-10.0", min: 9.0, max: 10.0, label: "9.0-10.0" },
      { range: "8.0-9.0", min: 8.0, max: 9.0, label: "8.0-9.0" },
      { range: "7.0-8.0", min: 7.0, max: 8.0, label: "7.0-8.0" },
      { range: "6.0-7.0", min: 6.0, max: 7.0, label: "6.0-7.0" },
      { range: "0.0-6.0", min: 0.0, max: 6.0, label: "0-6.0" },
    ];

    const distribution = buckets.map((b) => {
      const filtered = predictions.filter(
        (p) => p.cgpa >= b.min && p.cgpa < b.max
      );
      const placed = filtered.filter((p) => p.result === "Placed").length;
      return {
        range: b.range,
        total: filtered.length,
        placed,
        placementRate: filtered.length === 0 ? 0 : Math.round((placed / filtered.length) * 100),
      };
    });

    res.json(distribution);
  } catch (err) {
    res.status(500).json({ message: "Failed to load academic-distribution" });
  }
};

/* ================================
   8️⃣ ATTENDANCE IMPACT
   GET /api/bi/attendance-impact
================================ */
exports.getAttendanceImpact = async (req, res) => {
  try {
    const predictions = await Prediction.find({}, { attendance: 1, result: 1 });

    const buckets = [
      { range: "0-50%", min: 0, max: 50, label: "0-50" },
      { range: "50-70%", min: 50, max: 70, label: "50-70" },
      { range: "70-85%", min: 70, max: 85, label: "70-85" },
      { range: "85-100%", min: 85, max: 100, label: "85-100" },
    ];

    const distribution = buckets.map((b) => {
      const filtered = predictions.filter(
        (p) => p.attendance >= b.min && p.attendance < b.max
      );
      const placed = filtered.filter((p) => p.result === "Placed").length;
      return {
        range: b.range,
        count: filtered.length,
        placed,
        placementRate: filtered.length === 0 ? 0 : Math.round((placed / filtered.length) * 100),
      };
    });

    res.json(distribution);
  } catch (err) {
    res.status(500).json({ message: "Failed to load attendance-impact" });
  }
};

/* ================================
   9️⃣ BACKLOGS IMPACT
   GET /api/bi/backlogs-impact
================================ */
exports.getBacklogsImpact = async (req, res) => {
  try {
    const predictions = await Prediction.find({}, { historyOfBacklogs: 1, result: 1 });

    const categories = [
      { label: "No backlogs", backlogsCount: 0 },
      { label: "1 backlog", backlogsCount: 1 },
      { label: "2+ backlogs", backlogsCount: 2 },
    ];

    const distribution = categories.map((cat) => {
      let filtered;
      if (cat.backlogsCount === 0) {
        filtered = predictions.filter((p) => p.historyOfBacklogs === 0);
      } else if (cat.backlogsCount === 1) {
        filtered = predictions.filter((p) => p.historyOfBacklogs === 1);
      } else {
        filtered = predictions.filter((p) => p.historyOfBacklogs >= 2);
      }

      const placed = filtered.filter((p) => p.result === "Placed").length;
      return {
        backlogStatus: cat.label,
        count: filtered.length,
        placed,
        placementRate: filtered.length === 0 ? 0 : Math.round((placed / filtered.length) * 100),
      };
    });

    res.json(distribution);
  } catch (err) {
    res.status(500).json({ message: "Failed to load backlogs-impact" });
  }
};

/* ================================
   🔟 STREAM DETAILS (DRILL-DOWN)
   GET /api/bi/stream-details/:stream
   ✅ NEW: Interview Performance, Top Performers, Risk Analysis, Academic Distribution
================================ */
exports.getStreamDetails = async (req, res) => {
  try {
    const { stream } = req.params;

    if (!stream) {
      return res.status(400).json({ message: "Stream parameter required" });
    }

    const predictions = await Prediction.find({ stream });

    // Count distinct users (unique students)
    const distinctUserIds = await Prediction.distinct("clerkUserId", { stream });
    const totalStudents = distinctUserIds.length;
    
    // Total predictions made (can be > totalStudents since users can predict multiple times)
    const totalPredictions = predictions.length;
    
    const placedPredictions = predictions.filter((p) => p.result === "Placed").length;
    const placementRate = totalPredictions === 0 ? 0 : Math.round((placedPredictions / totalPredictions) * 100);

    const avgCgpa = totalPredictions === 0 ? 0 : (
      predictions.reduce((sum, p) => sum + (p.cgpa || 0), 0) / totalPredictions
    ).toFixed(2);

    const avgAttendance = totalPredictions === 0 ? 0 : (
      predictions.reduce((sum, p) => sum + (p.attendance || 0), 0) / totalPredictions
    ).toFixed(2);

    // ==========================================
    // 1️⃣ INTERVIEW PERFORMANCE STATS
    // ==========================================
    const interviewStats = await Prediction.aggregate([
      { $match: { stream } },
      {
        $group: {
          _id: null,
          avgAptitude: { $avg: "$aptitudeScore" },
          avgMachineTest: { $avg: "$machineTestScore" },
          avgMockInterview: { $avg: "$mockInterviewScore" },
          countAptitude: {
            $sum: { $cond: [{ $ne: ["$aptitudeScore", null] }, 1, 0] },
          },
          countMachineTest: {
            $sum: { $cond: [{ $ne: ["$machineTestScore", null] }, 1, 0] },
          },
          countMockInterview: {
            $sum: { $cond: [{ $ne: ["$mockInterviewScore", null] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          _id: 0,
          avgAptitude: { $round: ["$avgAptitude", 2] },
          avgMachineTest: { $round: ["$avgMachineTest", 2] },
          avgMockInterview: { $round: ["$avgMockInterview", 2] },
          countAptitude: 1,
          countMachineTest: 1,
          countMockInterview: 1,
        },
      },
    ]);

    // ==========================================
    // 2️⃣ TOP PERFORMERS (top 10 by composite score)
    // ==========================================
    const topPerformers = await Prediction.find({ stream })
      .select(
        "clerkUserId cgpa aptitudeScore machineTestScore mockInterviewScore attendance historyOfBacklogs result probability"
      )
      .sort({ cgpa: -1 })
      .limit(10)
      .lean();

    const topPerformerIds = [...new Set(topPerformers.map((p) => p.clerkUserId).filter(Boolean))];
    const clerkUsers = await Promise.all(
      topPerformerIds.map(async (clerkUserId) => {
        try {
          const clerkUser = await clerkClient.users.getUser(clerkUserId);
          return [clerkUserId, clerkUser];
        } catch (error) {
          return [clerkUserId, null];
        }
      })
    );
    const clerkUserMap = new Map(clerkUsers);

    const getDisplayName = (clerkUser, fallbackIndex) => {
      if (!clerkUser) return `Student #${fallbackIndex + 1}`;

      const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim();
      if (fullName) return fullName;
      if (clerkUser.username) return clerkUser.username;
      const primaryEmail =
        clerkUser.emailAddresses?.find(
          (email) => email.id === clerkUser.primaryEmailAddressId
        )?.emailAddress || clerkUser.emailAddresses?.[0]?.emailAddress;
      if (primaryEmail) return primaryEmail;

      return `Student #${fallbackIndex + 1}`;
    };

    // Calculate composite score for sorting
    const topPerformersWithScore = topPerformers.map((p, index) => {
      const clampPercentage = (value) => Math.min(Math.max(value, 0), 100);
      const normalizedCgpa = clampPercentage(((p.cgpa || 0) / 10) * 100);
      const normalizedAptitude = clampPercentage(((p.aptitudeScore || 0) / 30) * 100);
      const normalizedMachineTest = clampPercentage(((p.machineTestScore || 0) / 20) * 100);
      const normalizedMockInterview = clampPercentage(p.mockInterviewScore || 0);
      const interviewAvg =
        (normalizedAptitude + normalizedMachineTest + normalizedMockInterview) / 3;
      const compositeScore = clampPercentage(normalizedCgpa * 0.6 + interviewAvg * 0.4);
      const probability = (p.probability || 0) * 100; // Convert to percentage (0-100)
      const placementChances =
        probability >= 50 ? "High Chances" : "Low Chances";
      return {
        studentName: getDisplayName(clerkUserMap.get(p.clerkUserId), index),
        clerkUserId: p.clerkUserId,
        cgpa: p.cgpa,
        aptitudeScore: p.aptitudeScore,
        machineTestScore: p.machineTestScore,
        mockInterviewScore: p.mockInterviewScore,
        attendance: p.attendance,
        placementChances: placementChances,
        probability: parseFloat(probability.toFixed(2)),
        compositeScore: parseFloat(compositeScore.toFixed(2)),
      };
    });

    topPerformersWithScore.sort((a, b) => b.compositeScore - a.compositeScore);

    // ==========================================
    // 3️⃣ AT-RISK STUDENTS ANALYSIS
    // ==========================================
    const riskThresholds = {
      attendanceMin: 75, // Less than this
      aptitudeMin: 50, // Less than this
      machineTestMin: 50, // Less than this
      mockInterviewMin: 50, // Less than this
    };

    const atRiskStudents = predictions.filter((p) => {
      const lowAttendance = (p.attendance || 100) < riskThresholds.attendanceMin;
      const hasBacklogs = (p.historyOfBacklogs || 0) > 0;
      const lowAptitude = (p.aptitudeScore || 100) < riskThresholds.aptitudeMin;
      const lowMachineTest =
        (p.machineTestScore || 100) < riskThresholds.machineTestMin;
      const lowMockInterview =
        (p.mockInterviewScore || 100) < riskThresholds.mockInterviewMin;

      return (
        lowAttendance ||
        hasBacklogs ||
        lowAptitude ||
        lowMachineTest ||
        lowMockInterview
      );
    });

    const atRiskCount = atRiskStudents.length;
    const atRiskPlaced = atRiskStudents.filter((p) => p.result === "Placed").length;
    const atRiskPlacementRate =
      atRiskCount === 0 ? 0 : Math.round((atRiskPlaced / atRiskCount) * 100);

    // Risk analysis response now uses totalPredictions context
    const distinctAtRiskUsers = new Set(atRiskStudents.map(s => s.clerkUserId)).size;

    const latestStudentPredictionStages = [
      { $match: { stream } },
      { $sort: { clerkUserId: 1, createdAt: -1 } },
      {
        $group: {
          _id: "$clerkUserId",
          latestPrediction: { $first: "$$ROOT" },
        },
      },
      { $replaceRoot: { newRoot: "$latestPrediction" } },
    ];

    // ==========================================
    // 4️⃣ ACADEMIC DISTRIBUTION BY CGPA RANGE
    // ==========================================
    const academicDistribution = await Prediction.aggregate([
      ...latestStudentPredictionStages,
      {
        $group: {
          _id: {
            $cond: [
              { $gte: ["$cgpa", 9.0] },
              "9.0+",
              {
                $cond: [
                  { $gte: ["$cgpa", 8.0] },
                  "8.0-9.0",
                  {
                    $cond: [
                      { $gte: ["$cgpa", 7.0] },
                      "7.0-8.0",
                      {
                        $cond: [
                          { $gte: ["$cgpa", 6.0] },
                          "6.0-7.0",
                          "<6.0",
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          total: { $sum: 1 },
          placed: {
            $sum: {
              $cond: [{ $eq: ["$result", "Placed"] }, 1, 0],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          range: "$_id",
          total: 1,
          placed: 1,
          placementRate: {
            $cond: [
              { $eq: ["$total", 0] },
              0,
              { $round: [{ $multiply: [{ $divide: ["$placed", "$total"] }, 100] }, 2] },
            ],
          },
        },
      },
      {
        $sort: { range: -1 },
      },
    ]);

    // ==========================================
    // 5️⃣ ATTENDANCE IMPACT DISTRIBUTION
    // ==========================================
    const attendanceDistribution = await Prediction.aggregate([
      ...latestStudentPredictionStages,
      {
        $group: {
          _id: {
            $cond: [
              { $gte: ["$attendance", 90] },
              "90-100%",
              {
                $cond: [
                  { $gte: ["$attendance", 80] },
                  "80-90%",
                  {
                    $cond: [
                      { $gte: ["$attendance", 75] },
                      "75-80%",
                      "<75%",
                    ],
                  },
                ],
              },
            ],
          },
          total: { $sum: 1 },
          placed: {
            $sum: {
              $cond: [{ $eq: ["$result", "Placed"] }, 1, 0],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          range: "$_id",
          total: 1,
          placed: 1,
          placementRate: {
            $cond: [
              { $eq: ["$total", 0] },
              0,
              { $round: [{ $multiply: [{ $divide: ["$placed", "$total"] }, 100] }, 2] },
            ],
          },
        },
      },
      {
        $sort: { range: -1 },
      },
    ]);

    // ==========================================
    // 6️⃣ BACKLOGS IMPACT
    // ==========================================
    const backlogsImpact = await Prediction.aggregate([
      ...latestStudentPredictionStages,
      {
        $group: {
          _id: { $gt: ["$historyOfBacklogs", 0] },
          total: { $sum: 1 },
          placed: {
            $sum: {
              $cond: [{ $eq: ["$result", "Placed"] }, 1, 0],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          status: { $cond: ["$_id", "With Backlogs", "No Backlogs"] },
          total: 1,
          placed: 1,
          placementRate: {
            $cond: [
              { $eq: ["$total", 0] },
              0,
              { $round: [{ $multiply: [{ $divide: ["$placed", "$total"] }, 100] }, 2] },
            ],
          },
        },
      },
      { $sort: { status: -1 } }, // Ensure consistent ordering
    ]);

    // Ensure both categories exist in response (fill missing with 0)
    const backlogsImpactFull = [
      backlogsImpact.find((b) => b.status === "With Backlogs") || {
        status: "With Backlogs",
        total: 0,
        placed: 0,
        placementRate: 0,
      },
      backlogsImpact.find((b) => b.status === "No Backlogs") || {
        status: "No Backlogs",
        total: 0,
        placed: 0,
        placementRate: 0,
      },
    ];

    res.json({
      streamMetrics: {
        stream,
        totalStudents,
        totalPredictions,
        placedPredictions,
        placementRate,
        avgCgpa: parseFloat(avgCgpa),
        avgAttendance: parseFloat(avgAttendance),
      },
      interviewPerformance:
        interviewStats.length > 0
          ? interviewStats[0]
          : {
              avgAptitude: 0,
              avgMachineTest: 0,
              avgMockInterview: 0,
              countAptitude: 0,
              countMachineTest: 0,
              countMockInterview: 0,
            },
      topPerformers: topPerformersWithScore,
      riskAnalysis: {
        atRiskCount,
        atRiskPlaced,
        atRiskPlacementRate,
        totalPredictions,
        distinctAtRiskUsers,
      },
      academicDistribution,
      attendanceDistribution,
      backlogsImpact: backlogsImpactFull,
    });
  } catch (err) {
    console.error("Stream details error:", err);
    res.status(500).json({ message: "Failed to load stream details" });
  }
};

/* ================================
   1️⃣1️⃣ INTERVIEW SCORES DISTRIBUTION
   GET /api/bi/interview-scores-distribution
================================ */
exports.getInterviewScoresDistribution = async (req, res) => {
  try {
    const predictions = await Prediction.find({}, {
      aptitudeScore: 1,
      machineTestScore: 1,
      mockInterviewScore: 1,
    });

    const components = [
      { key: "aptitudeScore", component: "aptitude", label: "Aptitude Score", maxMark: 30 },
      { key: "machineTestScore", component: "machine", label: "Machine Test Score", maxMark: 20 },
      { key: "mockInterviewScore", component: "mock", label: "Mock Interview Score", maxMark: 100 },
    ];

    const distribution = components.map((comp) => {
      const scores = predictions
        .map((p) => p[comp.key])
        .filter((s) => s !== null && s !== undefined);

      if (scores.length === 0) {
        return {
          component: comp.component,
          label: comp.label,
          avgScore: 0,
          minScore: 0,
          maxScore: comp.maxMark,
          count: 0,
          distribution: [0, 0, 0, 0, 0],
        };
      }

      const avgScore = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2);
      const minScore = Math.min(...scores);
      const maxScore = Math.max(...scores);

      // Distribution buckets based on assessment type
      let buckets = [];
      if (comp.key === "aptitudeScore") {
        // Aptitude: 0-30
        buckets = [
          { min: 0, max: 6 },
          { min: 6, max: 12 },
          { min: 12, max: 18 },
          { min: 18, max: 24 },
          { min: 24, max: 30 },
        ];
      } else if (comp.key === "machineTestScore") {
        // Machine test: 0-20
        buckets = [
          { min: 0, max: 4 },
          { min: 4, max: 8 },
          { min: 8, max: 12 },
          { min: 12, max: 16 },
          { min: 16, max: 20 },
        ];
      } else {
        // Mock interview: 0-100
        buckets = [
          { min: 0, max: 20 },
          { min: 20, max: 40 },
          { min: 40, max: 60 },
          { min: 60, max: 80 },
          { min: 80, max: 100 },
        ];
      }

      const distributionCounts = buckets.map((b) =>
        scores.filter((s) => s >= b.min && s < b.max).length
      );

      return {
        component: comp.component,
        label: comp.label,
        avgScore: parseFloat(avgScore),
        minScore,
        maxScore: comp.maxMark, // Return expected max mark, not actual max from data
        count: scores.length,
        distribution: distributionCounts,
      };
    });

    res.json(distribution);
  } catch (err) {
    res.status(500).json({ message: "Failed to load interview scores distribution" });
  }
};

/* ================================
   1️⃣2️⃣ TIMELINE - ADVANCED (GROUPBY)
   GET /api/bi/timeline-advanced?groupBy=day|week|month
================================ */
exports.getTimelineAdvanced = async (req, res) => {
  try {
    const { groupBy = "day" } = req.query;

    let dateFormat;
    switch (groupBy) {
      case "week":
        dateFormat = "%G-W%V"; // ISO week format YYYY-Wxx
        break;
      case "month":
        dateFormat = "%Y-%m"; // YYYY-MM
        break;
      case "day":
      default:
        dateFormat = "%Y-%m-%d"; // YYYY-MM-DD
    }

    const timeline = await Prediction.aggregate([
      {
        $group: {
          _id: {
            $dateToString: {
              format: dateFormat,
              date: "$createdAt",
              timezone: "Asia/Kolkata",
            },
          },
          placed: {
            $sum: {
              $cond: [{ $eq: ["$result", "Placed"] }, 1, 0],
            },
          },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          period: "$_id",
          placed: 1,
          total: 1,
          placementRate: {
            $cond: [
              { $eq: ["$total", 0] },
              0,
              { $round: [{ $multiply: [{ $divide: ["$placed", "$total"] }, 100] }, 2] },
            ],
          },
          _id: 0,
        },
      },
    ]);

    res.json(timeline);
  } catch (err) {
    res.status(500).json({ message: "Failed to load timeline-advanced" });
  }
};
