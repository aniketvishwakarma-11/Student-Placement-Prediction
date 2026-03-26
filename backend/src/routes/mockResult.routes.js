const router = require("express").Router();
const { upload } = require("../middleware/upload");
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const mockResultController = require("../controllers/mockResult.controller");

// TPO upload
router.post(
  "/upload",
  auth,
  requireRole("tpo"),
  upload.single("file"),
  mockResultController.uploadMockResults
);

// Latest batch scoped by role
router.get(
  "/latest",
  auth,
  requireRole(["student", "mentor", "tpo"]),
  mockResultController.getLatestResults
);

// Batch detail (tpo)
router.get(
  "/batch/:id",
  auth,
  requireRole("tpo"),
  mockResultController.getBatchById
);

// Student history (all past mock results)
router.get(
  "/history",
  auth,
  requireRole("student"),
  mockResultController.getStudentHistory
);

module.exports = router;
