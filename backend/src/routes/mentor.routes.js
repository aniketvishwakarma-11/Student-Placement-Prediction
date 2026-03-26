const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const mentor = require("../controllers/mentor.controller");

// ============================================
// 🛡️ ALL ROUTES REQUIRE MENTOR ROLE
// ============================================

// ============================================
// 👨‍🏫 MENTOR DASHBOARD & STUDENTS
// ============================================

// Get all students assigned to this mentor (new system)
router.get("/assigned-students", auth, requireRole("mentor"), mentor.getAssignedStudents);

// Get all students assigned to this mentor (old MentorStudent model system)
router.get("/students", auth, requireRole("mentor"), mentor.getMyStudents);

// Get detailed information about a specific student
router.get("/students/:studentId", auth, requireRole("mentor"), mentor.getStudentDetails);

// ============================================
// 📝 FEEDBACK & NOTES
// ============================================

// Add or update feedback/notes for a student
router.post("/students/:studentId/feedback", auth, requireRole("mentor"), mentor.addFeedback);

// Get feedback for a student
router.get("/students/:studentId/feedback", auth, requireRole("mentor"), mentor.getFeedback);

// ============================================
// 📊 MENTOR ANALYTICS
// ============================================

// Get mentor's dashboard statistics
router.get("/dashboard", auth, requireRole("mentor"), mentor.getMentorDashboard);

// ============================================
// 👤 MENTOR PROFILE
// ============================================

// Get mentor's own profile information
router.get("/profile", auth, requireRole("mentor"), mentor.getMentorProfile);

module.exports = router;
