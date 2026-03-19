// controllers/resume.controller.js

const axios = require("axios");
const FormData = require("form-data");
const ResumeProfile = require("../models/ResumeProfile");
const { orchestrateAnalyzeResume } = require("../services/aiOrchestrator");

// ─── ML PATH (existing) ───────────────────────────────────────────────────────
exports.uploadResume = async (req, res) => {
  try {
    const userId = req.clerkUserId;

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

    if (!data || Object.keys(data).length === 0) {
      return res.status(422).json({ error: "Resume analysis returned empty data" });
    }

    const resumeProfile = await ResumeProfile.findOneAndUpdate(
      { clerkUserId: userId },
      { ...data, atsScore: data.ats_score },
      { upsert: true, new: true }
    );

    res.json({ message: "Resume analyzed successfully", data: resumeProfile });

  } catch (error) {
    console.error("uploadResume error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// ─── AI PATH (new — Affinda + Gemini, no DB save) ────────────────────────────
exports.uploadResumeWithAI = async (req, res) => {
  try {
    const file = req.file; 

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // 1. Send to Affinda
    const formData = new FormData();
    formData.append("file", file.buffer, file.originalname);
    formData.append("workspace", process.env.AFFINDA_WORKSPACE_ID);
    formData.append("documentType", process.env.AFFINDA_DOCUMENT_TYPE_ID);

    const affindaRes = await axios.post(
      "https://api.affinda.com/v3/documents",
      formData,
      {
        headers: {
          Authorization: `Bearer ${process.env.AFFINDA_API_KEY}`,
          ...formData.getHeaders(),
        },
      }
    );

    const data = affindaRes.data.data;

    //Use when affinda expires or if you want to test without affinda
    // With your own ML service:
    // const formData = new FormData();
    // formData.append("file", file.buffer, file.originalname);

    // const parsed = await axios.post(
    //   `${process.env.ML_SERVICE_URL}/parse-resume`,
    //   formData,
    //   { headers: formData.getHeaders() }
    // );

    // const data = parsed.data;

    // 2. Build text for Gemini
    const extractedText = [
      data.summary?.raw || "",
      data.objective?.raw || "",
      (data.project || []).map((p) => p.raw).join(" "),
    ].join("\n");

    // 3. Call AI (Cloudflare with Gemini fallback)
    const { result: aiResult, model } = await orchestrateAnalyzeResume({
      text: extractedText,
      name: data.candidateName?.raw,
      education: data.education,
    });
    console.log(`[Resume Controller] Analysis completed using: ${model}`);

    // 4. Return — intentionally not saved to DB
    res.json({
      success: true,
      basicInfo: {
        name: data.candidateName?.raw,
        email: data.email?.[0]?.raw,
        phone: data.phoneNumber?.[0]?.raw,
        location: data.location?.raw,
      },
      aiAnalysis: {
        ...aiResult,
        model: model, // Include which model was used
      },
    });

  } catch (error) {
    console.error("uploadResumeWithAI error:", error.response?.data || error.message);
    res.status(500).json({ error: "AI is overwhelmed right now. Try again in a minute." });
  }
};

// ─── GET ──────────────────────────────────────────────────────────────────────
exports.getMyResume = async (req, res) => {
  try {
    const userId = req.clerkUserId;
    const resume = await ResumeProfile.findOne({ clerkUserId: userId });

    if (!resume) {
      return res.status(404).json({ error: "No resume data found" });
    }

    res.json(resume);
  } catch (error) {
    console.error("getMyResume error:", error.message);
    res.status(500).json({ error: "Error fetching resume" });
  }
};