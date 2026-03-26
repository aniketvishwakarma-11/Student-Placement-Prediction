const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token" });
    }

    const token = authHeader.split(" ")[1];

    // ⚠️ DEV-ONLY: decode without time validation
    const decoded = jwt.decode(token);

    if (!decoded?.sub) {
      return res.status(401).json({ message: "Invalid token" });
    }

    req.clerkUserId = decoded.sub;

    // Check if user account is active
    const user = await User.findOne({ clerkUserId: decoded.sub });
    if (user && user.status === "inactive") {
      return res.status(403).json({ message: "Account has been deactivated" });
    }

    next();
  } catch (err) {
    console.error("AUTH ERROR:", err);
    res.status(401).json({ message: "Unauthorized" });
  }
};
