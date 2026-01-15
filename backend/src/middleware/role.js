const User = require("../models/User");

const requireRole = (role) => {
  return async (req, res, next) => {
    try {
      const user = await User.findOne({
        clerkUserId: req.clerkUserId,
      });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.role !== role) {
        return res.status(403).json({ message: "Access denied" });
      }

      req.user = user;
      next();
    } catch (error) {
      res.status(500).json({ message: "Role verification failed" });
    }
  };
};

module.exports = requireRole;
