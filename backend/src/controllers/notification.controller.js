const Notification = require("../models/Notification");
const User = require("../models/User");

exports.listNotifications = async (req, res) => {
  try {
    const user = await User.findOne({ clerkUserId: req.clerkUserId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const notifications = await Notification.find({
      $or: [
        { clerkUserId: req.clerkUserId },
        { recipientRole: user.role, clerkUserId: null },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.json({ success: true, data: notifications });
  } catch (error) {
    console.error("[NOTIFICATIONS LIST] ERROR", error);
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findOne({ clerkUserId: req.clerkUserId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    const isOwner = notification.clerkUserId === req.clerkUserId;
    const isRoleRecipient = !notification.clerkUserId && notification.recipientRole === user.role;

    if (!isOwner && !isRoleRecipient) {
      return res.status(403).json({ message: "Access denied" });
    }

    notification.read = true;
    await notification.save();

    res.json({ success: true, data: notification });
  } catch (error) {
    console.error("[NOTIFICATIONS READ] ERROR", error);
    res.status(500).json({ message: "Failed to update notification" });
  }
};
