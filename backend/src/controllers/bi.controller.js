const Prediction = require("../models/Prediction");
const User = require("../models/User");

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
