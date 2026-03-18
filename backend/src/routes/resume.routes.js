// routes/resume.routes.js

const express = require("express");
const multer = require("multer");
const auth = require("../middleware/auth");
const {
  uploadResume,
  uploadResumeWithAI,
  getMyResume,
} = require("../controllers/resume_controller");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// ML path — saves to DB
router.post("/upload", auth, upload.single("file"), uploadResume);

// AI path — Affinda + Gemini, no DB save
router.post("/upload-ai", auth, upload.single("file"), uploadResumeWithAI);

// Get saved resume
router.get("/me", auth, getMyResume);

module.exports = router;