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

// ✅ PHASE 1 - 8 NEW ENDPOINTS
router.get("/demographics-gender", auth, requireRole("tpo"), bi.getDemographicsGender);
router.get("/demographics-hostel", auth, requireRole("tpo"), bi.getDemographicsHostel);
router.get("/academic-distribution", auth, requireRole("tpo"), bi.getAcademicDistribution);
router.get("/attendance-impact", auth, requireRole("tpo"), bi.getAttendanceImpact);
router.get("/backlogs-impact", auth, requireRole("tpo"), bi.getBacklogsImpact);
router.get("/stream-details/:stream", auth, requireRole("tpo"), bi.getStreamDetails);
router.get("/interview-scores-distribution", auth, requireRole("tpo"), bi.getInterviewScoresDistribution);
router.get("/timeline-advanced", auth, requireRole("tpo"), bi.getTimelineAdvanced);

module.exports = router;
