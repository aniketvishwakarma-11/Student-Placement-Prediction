// backend/src/middleware/firebaseAuth.js
const { auth } = require("../config/firebase");
const User = require("../models/User");

const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const bearerPrefix = "Bearer ";
    const token = authHeader?.startsWith(bearerPrefix)
      ? authHeader.slice(bearerPrefix.length).trim()
      : null;

    const isLikelyJwt = token && token.split(".").length === 3;

    if (!token || token === "null" || token === "undefined" || !isLikelyJwt) {
      return res.status(401).json({ 
        error: "Invalid token",
        message: "A valid Firebase ID token is required"
      });
    }

    // Verify token with Firebase
    const decodedToken = await auth.verifyIdToken(token);
    req.firebaseUID = decodedToken.uid;
    req.userEmail = decodedToken.email;
    req.userName = decodedToken.name || null;
    
    // Get user from MongoDB using firebaseUID
    const user = await User.findOne({ clerkUserId: decodedToken.uid });
    
    const isCreateUserRoute = req.baseUrl === "/api/auth" && req.path === "/create-user";
    const isRoleAssignmentRoute = req.baseUrl === "/api/profile" && req.path === "/role";

    // Allow account bootstrap routes before a Mongo user document exists
    if (!user && !isCreateUserRoute && !isRoleAssignmentRoute) {
      return res.status(404).json({ 
        error: "User not found",
        message: "Please complete your profile setup"
      });
    }

    if (user) {
      const nextEmail = decodedToken.email || user.email;
      const nextDisplayName = decodedToken.name || user.displayName;
      const nextMentorName =
        user.role === "mentor"
          ? user.mentorName || nextDisplayName || nextEmail?.split("@")[0]
          : user.mentorName;

      if (
        nextEmail !== user.email ||
        nextDisplayName !== user.displayName ||
        nextMentorName !== user.mentorName
      ) {
        user.email = nextEmail;
        user.displayName = nextDisplayName;
        user.mentorName = nextMentorName;
        await user.save();
      }
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Token verification error:", error);
    
    if (error.code === "auth/id-token-expired") {
      return res.status(401).json({ 
        error: "Token expired",
        message: "Please sign in again"
      });
    }
    
    res.status(401).json({ 
      error: "Unauthorized",
      message: error.message || "Invalid token"
    });
  }
};

module.exports = { verifyFirebaseToken };
