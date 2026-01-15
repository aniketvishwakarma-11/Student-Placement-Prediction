
const User = require("../models/User");

exports.saveProfile = async (req, res) => {
  try {
    const clerkUserId = req.clerkUserId;
    const { age, gender, stream, hostel } = req.body;

    const user = await User.findOne({ clerkUserId });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.age = age;
    user.gender = gender;
    user.stream = stream;
    user.hostel = hostel;
    user.profileCompleted = true;

    await user.save();

    res.json({
      success: true,
      message: "Profile saved successfully",
    });
  } catch (err) {
    console.error("PROFILE SAVE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getProfile = async (req, res) => {
  const user = await User.findOne({ clerkUserId: req.clerkUserId });

  if (!user) {
    return res.json({
      role: null,
      profileCompleted: false,
    });
  }

  return res.json({
    role: user.role,
    profileCompleted: user.profileCompleted,
  });
};



exports.setRole = async (req, res) => {
  try {
    const { role, tpoCode } = req.body;
    const clerkUserId = req.clerkUserId;

    // 🔒 Check existing user
    let user = await User.findOne({ clerkUserId });

    // ❌ Prevent role change
    if (user?.role) {
      return res.status(400).json({
        message: "Role already assigned and cannot be changed",
      });
    }

    // 🔐 TPO security
    if (role === "tpo") {
      if (tpoCode !== process.env.TPO_SECRET_CODE) {
        return res.status(401).json({ message: "Invalid TPO code" });
      }
    }

    // Create or update user
    if (!user) {
      user = new User({
        clerkUserId,
        role,
      });
    } else {
      user.role = role;
    }

    await user.save();

    res.json({ success: true, role });
  } catch (err) {
    console.error("ROLE SET ERROR 👉", err);
    res.status(500).json({ message: "Internal server error" });
  }
};



