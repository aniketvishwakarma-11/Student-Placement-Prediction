const jwt = require("jsonwebtoken");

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
    next();
  } catch (err) {
    console.error("AUTH ERROR:", err);
    res.status(401).json({ message: "Unauthorized" });
  }
};
