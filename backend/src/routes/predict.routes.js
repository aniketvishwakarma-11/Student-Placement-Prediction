const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth");
const {
  predictPlacement,
  getPredictions,
} = require("../controllers/predict.controller");

router.post("/", authMiddleware, predictPlacement);
router.get("/", authMiddleware, getPredictions);

module.exports = router;
