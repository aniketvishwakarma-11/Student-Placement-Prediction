// backend/src/controllers/auth.controller.js
const User = require("../models/User");
const { auth } = require("../config/firebase");

const getFirebaseProfile = async (firebaseUID, fallbackEmail) => {
  try {
    const firebaseUser = await auth.getUser(firebaseUID);
    return {
      email: firebaseUser.email || fallbackEmail || null,
      displayName: firebaseUser.displayName || null,
    };
  } catch (error) {
    console.error("[AUTH] Failed to fetch Firebase profile:", error.message);
    return {
      email: fallbackEmail || null,
      displayName: null,
    };
  }
};

// Create or update user profile when they sign up
const createUser = async (req, res) => {
  try {
    const { firebaseUID, role, email: requestEmail } = req.body;
    const authUID = req.firebaseUID;

    // Verify token matches the user being created
    if (authUID !== firebaseUID) {
      return res.status(403).json({ 
        error: "Forbidden",
        message: "Cannot create profile for another user"
      });
    }

    const firebaseProfile = await getFirebaseProfile(firebaseUID, requestEmail || req.userEmail);

    // Check if user already exists
    let user = await User.findOne({ clerkUserId: firebaseUID });

    if (user) {
      user.email = firebaseProfile.email || user.email;
      user.displayName = firebaseProfile.displayName || user.displayName;
      if (user.role === "mentor" && !user.mentorName) {
        user.mentorName = user.displayName || user.email?.split("@")[0] || user.mentorName;
      }
      await user.save();

      return res.status(200).json({ 
        success: true,
        message: "User profile already exists",
        data: user 
      });
    }

    // Create new user
    user = new User({
      clerkUserId: firebaseUID, // Store Firebase UID in clerkUserId field
      role: role || "student",
      profileCompleted: false,
      status: "active",
      email: firebaseProfile.email,
      displayName: firebaseProfile.displayName,
      mentorName:
        role === "mentor"
          ? firebaseProfile.displayName || firebaseProfile.email?.split("@")[0]
          : undefined,
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: "User profile created successfully",
      data: user,
    });
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({
      error: "Failed to create user",
      message: error.message,
    });
  }
};

// Get current user profile
const getCurrentUser = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      error: "Failed to get user",
      message: error.message,
    });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const { cgpa, attendance, internships, historyOfBacklogs, age, gender, stream, isDiplomaStudent, sscMarks, hscMarks, diplomaMarks } = req.body;
    const firebaseUID = req.firebaseUID;

    const updateData = {
      profileCompleted: true,
    };

    // Add fields if provided
    if (cgpa !== undefined) updateData.cgpa = cgpa;
    if (attendance !== undefined) updateData.attendance = attendance;
    if (internships !== undefined) updateData.internships = internships;
    if (historyOfBacklogs !== undefined) updateData.historyOfBacklogs = historyOfBacklogs;
    if (age !== undefined) updateData.age = age;
    if (gender !== undefined) updateData.gender = gender;
    if (stream !== undefined) updateData.stream = stream;
    if (isDiplomaStudent !== undefined) updateData.isDiplomaStudent = isDiplomaStudent;
    if (sscMarks !== undefined) updateData.sscMarks = sscMarks;
    if (hscMarks !== undefined) updateData.hscMarks = hscMarks;
    if (diplomaMarks !== undefined) updateData.diplomaMarks = diplomaMarks;

    const user = await User.findOneAndUpdate(
      { clerkUserId: firebaseUID },
      { $set: updateData },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      error: "Failed to update profile",
      message: error.message,
    });
  }
};

// Set authentication cookie
const setCookie = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        error: "Token is required",
      });
    }

    // Set cookie with token (httpOnly, secure in production)
    res.cookie("firebaseToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    });

    res.json({
      success: true,
      message: "Token set successfully",
    });
  } catch (error) {
    console.error("Set cookie error:", error);
    res.status(500).json({
      error: "Failed to set cookie",
      message: error.message,
    });
  }
};

// Logout user
const logout = async (req, res) => {
  try {
    // Clear the authentication cookie
    res.clearCookie("firebaseToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      error: "Failed to logout",
      message: error.message,
    });
  }
};

module.exports = {
  createUser,
  getCurrentUser,
  updateProfile,
  setCookie,
  logout,
};
