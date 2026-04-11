const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth");
const {
  predictPlacement,
  getPredictions,
  getLatestResult,
} = require("../controllers/predict.controller");
const { analyzeResultWithAI, chatWithAI } = require("../controllers/predict_ai.controller");

router.post("/", authMiddleware, predictPlacement);
router.get("/latest", authMiddleware, getLatestResult);  // 🔹 NEW: Unified latest endpoint
router.get("/", authMiddleware, getPredictions);
router.post("/ai-analysis", authMiddleware, analyzeResultWithAI);
router.post("/chat", authMiddleware, chatWithAI);

module.exports = router;
