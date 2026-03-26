const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const admin = require("../controllers/admin.controller");

// ============================================
// 🛡️ ALL ROUTES REQUIRE ADMIN ROLE
// ============================================

// ============================================
// 👥 USER ACCOUNT MANAGEMENT
// ============================================

// Create a new user account
router.post("/accounts", auth, requireRole("admin"), admin.createAccount);

// Get all users with optional filters
router.get("/accounts", auth, requireRole("admin"), admin.getAllUsers);

// Get specific user by ID
router.get("/accounts/:id", auth, requireRole("admin"), admin.getUserById);

// Update user status (activate/deactivate)
router.put("/accounts/:id/status", auth, requireRole("admin"), admin.updateUserStatus);

// Delete user account
router.delete("/accounts/:id", auth, requireRole("admin"), admin.deleteUser);

// ============================================
// 👨‍🏫 MENTOR-STUDENT ASSIGNMENTS
// ============================================

// Assign a mentor to a student
router.post("/mentors/assign", auth, requireRole("admin"), admin.assignMentorToStudent);

// Get all mentor-student assignments with optional filters
router.get("/mentors/assignments", auth, requireRole("admin"), admin.getAssignments);

// Update assignment status (pending → approved → active)
router.put("/mentors/assignments/:assignmentId", auth, requireRole("admin"), admin.updateAssignmentStatus);

// Delete an assignment
router.delete("/mentors/assignments/:assignmentId", auth, requireRole("admin"), admin.deleteAssignment);

module.exports = router;
