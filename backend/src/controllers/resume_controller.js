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

// ─── AI PATH (ML Service + Gemini, no DB save) ────────────────────────────
exports.uploadResumeWithAI = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // 1. Parse resume using ML Service
    const formData = new FormData();
    formData.append("file", file.buffer, file.originalname);

    const parsed = await axios.post(
      `${process.env.ML_SERVICE_URL}/parse-resume`,
      formData,
      { headers: formData.getHeaders() }
    );

    const data = parsed.data?.data || {};

    const projectText = Array.isArray(data.project)
      ? data.project.map((p) => p?.raw || "").filter(Boolean).join("\n")
      : "";

    const educationText = Array.isArray(data.education)
      ? data.education.map((e) => e?.raw || "").filter(Boolean).join("\n")
      : "";

    // 2. Build text for AI Analysis
    const extractedText = [
      data.summary?.raw || "",
      data.objective?.raw || "",
      projectText,
      educationText,
      data.rawText || "",
    ]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, 8000);

    if (extractedText.length < 80) {
      return res.status(422).json({
        error: "Could not extract enough resume text for AI analysis. Please upload a clear PDF or DOCX file.",
      });
    }

    // 3. Call AI (Gemini with Cloudflare fallback)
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
    const upstreamStatus = error.response?.status;
    const upstreamDetail = error.response?.data?.detail || error.response?.data?.error;

    console.error("uploadResumeWithAI error:", error.response?.data || error.message);

    if (upstreamStatus === 422) {
      return res.status(422).json({
        error: upstreamDetail || "Resume could not be parsed reliably. Please upload a clear PDF or DOCX file.",
      });
    }

    res.status(500).json({ error: "Failed to parse resume. Please try again." });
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