// routes/resume.routes.js

const express = require("express");
const { uploadResume, getMyResume } = require("../controllers/resume_controller");
const { upload } = require("../middleware/upload");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/upload", auth, upload.single("file"), uploadResume);
router.get("/me", auth, getMyResume);

module.exports = router;