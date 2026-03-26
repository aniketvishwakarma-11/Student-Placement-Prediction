const express = require("express");
const router = express.Router();
const {
  getProfile,
  saveProfile,
  updateProfile,
  setRole,
  getAllMentors,
  selectMentor,
  getMyMentor,
} = require("../controllers/profile.controller");

// Note: verifyFirebaseToken is already applied in app.js
router.get("/", getProfile);
router.post("/", saveProfile);
router.put("/", updateProfile);
router.post("/role", setRole);

// 👨‍🏫 Mentor-related endpoints
router.get("/mentors/all", getAllMentors);
router.post("/mentor/select", selectMentor);
router.get("/mentor/me", getMyMentor);

module.exports = router;
