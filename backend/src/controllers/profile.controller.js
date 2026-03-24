
const User = require("../models/User");

// exports.saveProfile = async (req, res) => {
//   try {
//     const clerkUserId = req.clerkUserId;
//     const { age, gender, stream, hostel } = req.body;

//     const user = await User.findOne({ clerkUserId });

//     if (!user) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     user.age = age;
//     user.gender = gender;
//     user.stream = stream;
//     user.hostel = hostel;
//     user.profileCompleted = true;

//     await user.save();

//     res.json({
//       success: true,
//       message: "Profile saved successfully",
//     });
//   } catch (err) {
//     console.error("PROFILE SAVE ERROR:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };


//new save profile
exports.saveProfile = async (req, res) => {
  try {
    const clerkUserId = req.clerkUserId;

    const {
      age,
      gender,
      stream,
      hostel,
      sscMarks,
      hscMarks,
      diplomaMarks,
      isDiplomaStudent,
      cgpa,
      attendance,
      internships,
      historyOfBacklogs,
    } = req.body;

    const user = await User.findOne({ clerkUserId });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Basic fields
    user.age = age;
    user.gender = gender;
    user.stream = stream;
    user.hostel = hostel;

    // Academic fields (pre-university)
    user.sscMarks = sscMarks;
    user.isDiplomaStudent = isDiplomaStudent;

    if (isDiplomaStudent) {
      user.diplomaMarks = diplomaMarks;
      user.hscMarks = undefined;
    } else {
      user.hscMarks = hscMarks;
      user.diplomaMarks = undefined;
    }

    // Profile data fields (current/ongoing academics)
    user.cgpa = cgpa;
    user.attendance = attendance;
    user.internships = internships;
    user.historyOfBacklogs = historyOfBacklogs;

    // Profile completion check: requires all basic + academic + profile data
    if (
      age &&
      gender &&
      stream &&
      sscMarks &&
      (isDiplomaStudent ? diplomaMarks : hscMarks) &&
      cgpa !== undefined &&
      cgpa !== null &&
      attendance !== undefined &&
      attendance !== null &&
      internships !== undefined &&
      internships !== null &&
      historyOfBacklogs !== undefined &&
      historyOfBacklogs !== null
    ) {
      user.profileCompleted = true;
    }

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


// exports.getProfile = async (req, res) => {
//   const user = await User.findOne({ clerkUserId: req.clerkUserId });

//   if (!user) {
//     return res.json({
//       role: null,
//       profileCompleted: false,
//     });
//   }

//   // return res.json({
//   //   role: user.role,
//   //   profileCompleted: user.profileCompleted,
//   // });

//    return res.json({
//     role: user.role,
//     profileCompleted: user.profileCompleted,
//     sscMarks: user.sscMarks,
//     hscMarks: user.hscMarks,
//     diplomaMarks: user.diplomaMarks,
//     isDiplomaStudent: user.isDiplomaStudent,
//    });
// };


exports.getProfile = async (req, res) => {
  const user = await User.findOne({ clerkUserId: req.clerkUserId });

  if (!user) {
    return res.json({
      role: null,
      profileCompleted: false,
    });
  }

  // ✅ Return profileCompleted directly (already validated during save)
  return res.json({
    role: user.role,
    profileCompleted: user.profileCompleted === true,
    sscMarks: user.sscMarks,
    hscMarks: user.hscMarks,
    diplomaMarks: user.diplomaMarks,
    isDiplomaStudent: user.isDiplomaStudent,
    cgpa: user.cgpa,
    attendance: user.attendance,
    internships: user.internships,
    historyOfBacklogs: user.historyOfBacklogs,
    age: user.age,
    gender: user.gender,
    stream: user.stream,
    hostel: user.hostel,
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



