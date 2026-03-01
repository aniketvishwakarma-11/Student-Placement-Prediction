const axios = require("axios");
const Prediction = require("../models/Prediction");
const User = require("../models/User");
require("dotenv").config();


exports.predictPlacement = async (req, res) => {
    try {
        const clerkUserId = req.clerkUserId;

        // 1️⃣ Get user profile data
        const user = await User.findOne({ clerkUserId });
        if (!user || user.role !== "student") {
            return res.status(403).json({ message: "Only students can predict" });
        }

        // 2️⃣ Build payload for ML
        const mlPayload = {
            Age: user.age,
            Gender: user.gender,
            Stream: user.stream,
            Hostel: user.hostel ? 1 : 0,

            SSC_Percentage: req.body.sscPercentage,
            HSC_Percentage: req.body.hscPercentage,
            CGPA: req.body.cgpa,
            Attendance: req.body.attendance,
            Internships: req.body.internships,
            HistoryOfBacklogs: req.body.historyOfBacklogs,
            AptitudeScore: req.body.aptitudeScore,
            MachineTestScore: req.body.machineTestScore,
            MockInterviewScore: req.body.mockInterviewScore,
        };

        try {
            // 3️⃣ Call ML service
            const mlResponse = await axios.post(
                `${process.env.ML_SERVICE_URL}/predict`,
                mlPayload,
                { timeout: 30000 }
            );

            const { probability, academic_probability, mock_probability, result } = mlResponse.data;

            // 4️⃣ Store prediction
            const prediction = await Prediction.create({
                clerkUserId: req.clerkUserId,

                // INPUT SNAPSHOT
                cgpa: req.body.cgpa,
                attendance: req.body.attendance,
                internships: req.body.internships,
                historyOfBacklogs: req.body.historyOfBacklogs,
                aptitudeScore: req.body.aptitudeScore,
                machineTestScore: req.body.machineTestScore,
                mockInterviewScore: req.body.mockInterviewScore,

                // from user profile (recommended)
                stream: user.stream,
                gender: user.gender,
                hostel: user.hostel,

                // OUTPUT
                probability,
                academic_probability, 
                mock_probability,
                result,

            });


            res.json(prediction);
        } catch (err) {
            console.log("ML sleeping, retrying ..")
        }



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
