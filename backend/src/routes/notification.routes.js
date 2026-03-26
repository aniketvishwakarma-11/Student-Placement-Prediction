const router = require("express").Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const notificationController = require("../controllers/notification.controller");

router.get(
  "/",
  auth,
  requireRole(["student", "mentor", "tpo", "admin"]),
  notificationController.listNotifications
);

router.patch(
  "/:id/read",
  auth,
  requireRole(["student", "mentor", "tpo", "admin"]),
  notificationController.markAsRead
);

module.exports = router;
