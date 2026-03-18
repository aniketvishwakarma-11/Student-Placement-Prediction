// controllers/resume.controller.js

const axios = require("axios");
const FormData = require("form-data");
const ResumeProfile = require("../models/ResumeProfile");

exports.uploadResume = async (req, res) => {
  try {
    const userId = req.clerkUserId;
    console.log("User ID:", userId);

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const formData = new FormData();
    formData.append("file", req.file.buffer, req.file.originalname);

    const response = await axios.post(
      `${process.env.ML_SERVICE_URL}/analyze-resume`,
      formData,
      { headers: formData.getHeaders() }
    );
    
    const data = response.data;

    // ✅ Guard: ensure Python actually returned meaningful data
    if (!data || Object.keys(data).length === 0) {
      return res.status(422).json({ error: "Resume analysis returned empty data" });
    }

    const resumeProfile = await ResumeProfile.findOneAndUpdate(
      { clerkUserId: userId },
      {
        ...data,
        atsScore: data.ats_score,
      },
      { upsert: true, new: true }
    );

    res.json({
      message: "Resume analyzed successfully",
      data: resumeProfile,
    });

  } catch (error) {
    console.error("uploadResume error:", error.message);

    // ✅ Don't let a failed upload leave a ghost resume document
    // (findOneAndUpdate with upsert only runs if we reach that line, so this is safe)
    // res.status(500).json({ error: "Resume processing failed" });
    res.status(500).json({ error:  error.message});
  }
};

exports.getMyResume = async (req, res) => {
    console.log("getMyResume function called");
  try {
    const userId = req.clerkUserId;

    const resume = await ResumeProfile.findOne({ clerkUserId: userId });

    if (!resume) {
        console.log("No resume found for user:", userId);
      return res.status(404).json({ error: "No resume data found" }); 
    }

    res.json(resume);

  } catch (error) {
    console.error("getMyResume error:", error.message);
    res.status(500).json({ error: "Error fetching resume" });
  }
};