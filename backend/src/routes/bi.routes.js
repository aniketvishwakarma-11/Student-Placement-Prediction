const router = require("express").Router();
const auth = require("../middleware/auth");
const bi = require("../controllers/bi.controller");

router.get("/overview", auth, bi.getOverview);
router.get("/stream-wise", auth, bi.getStreamWise);
router.get("/timeline", auth, bi.getTimeline);
router.get("/probability-distribution", auth, bi.getProbabilityDistribution);

module.exports = router;
