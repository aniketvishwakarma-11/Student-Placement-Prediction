const router = require("express").Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const bi = require("../controllers/bi.controller");

// 🔒 TPO ONLY ROUTES
router.get("/overview", auth, requireRole("tpo"), bi.getOverview);
router.get("/stream-wise", auth, requireRole("tpo"), bi.getStreamWise);
router.get("/timeline", auth, requireRole("tpo"), bi.getTimeline);
router.get(
  "/probability-distribution",
  auth,
  requireRole("tpo"),
  bi.getProbabilityDistribution
);

module.exports = router;
