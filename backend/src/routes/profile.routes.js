const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth");
const {
  getProfile,
  saveProfile,
  updateProfile,
  setRole
} = require("../controllers/profile.controller");

router.get("/", authMiddleware, getProfile);
router.post("/", authMiddleware, saveProfile);
router.put("/", authMiddleware, updateProfile);
router.post("/role", authMiddleware, setRole);

module.exports = router;
