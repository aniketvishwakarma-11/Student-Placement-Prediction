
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
      collegeEmail,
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
    user.collegeEmail = collegeEmail;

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

    

    // ✅ FIXED: Profile completion check now properly handles 0 values
    // Use explicit !== checks instead of falsy checks (0 is falsy but valid)
    const hasAllBasicFields = age && gender && stream && sscMarks;
    const hasAcademicMarks = isDiplomaStudent ? diplomaMarks : hscMarks;
    const hasProfileData =
      cgpa !== undefined &&
      cgpa !== null &&
      attendance !== undefined &&
      attendance !== null &&
      internships !== undefined &&
      internships !== null &&
      historyOfBacklogs !== undefined &&
      historyOfBacklogs !== null;

    

    if (hasAllBasicFields && hasAcademicMarks && hasProfileData) {
      user.profileCompleted = true;
      console.log("[PROFILE SAVE] Setting profileCompleted = true");
    }

    await user.save();

   

    res.json({
      success: true,
      message: "Profile saved successfully",
      data: {
        cgpa: user.cgpa,
        attendance: user.attendance,
        internships: user.internships,
        historyOfBacklogs: user.historyOfBacklogs,
      },
    });
  } catch (err) {
    console.error("[PROFILE SAVE] ERROR:", err);
    console.error("[PROFILE SAVE] Full error details:", err.message, err.errors);

    // ✅ IMPROVED: Return specific validation errors instead of generic error
    if (err.name === "ValidationError") {
      const validationErrors = {};
      for (const field in err.errors) {
        validationErrors[field] = err.errors[field].message;
      }
      console.error("[PROFILE SAVE] Validation errors:", validationErrors);
      return res.status(400).json({
        message: "Validation error",
        errors: validationErrors,
      });
    }

    res.status(500).json({
      message: "Server error",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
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
    collegeEmail: user.collegeEmail,
  });
};

// ✅ NEW: Update profile (PUT endpoint) - for updating existing profile data
exports.updateProfile = async (req, res) => {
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
      collegeEmail,
    } = req.body;

    // ✅ DEBUG: Log received values
    console.log("[PROFILE UPDATE] Received data for user:", clerkUserId, {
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
    });

    // Build update object - only include fields that are provided
    const updateData = {};
    if (age !== undefined) updateData.age = age;
    if (gender !== undefined) updateData.gender = gender;
    if (stream !== undefined) updateData.stream = stream;
    if (hostel !== undefined) updateData.hostel = hostel;
    if (sscMarks !== undefined) updateData.sscMarks = sscMarks;
    if (isDiplomaStudent !== undefined) updateData.isDiplomaStudent = isDiplomaStudent;
    if (collegeEmail !== undefined) updateData.collegeEmail = collegeEmail;

    if (isDiplomaStudent) {
      if (diplomaMarks !== undefined) updateData.diplomaMarks = diplomaMarks;
      updateData.hscMarks = undefined;
    } else {
      if (hscMarks !== undefined) updateData.hscMarks = hscMarks;
      updateData.diplomaMarks = undefined;
    }

    if (cgpa !== undefined && cgpa !== null) updateData.cgpa = cgpa;
    if (attendance !== undefined && attendance !== null) updateData.attendance = attendance;
    if (internships !== undefined && internships !== null) updateData.internships = internships;
    if (historyOfBacklogs !== undefined && historyOfBacklogs !== null)
      updateData.historyOfBacklogs = historyOfBacklogs;

    // Find user first to check profile completion
    const user = await User.findOne({ clerkUserId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Merge update data with current user data to check profile completion
    const mergedData = { ...user.toObject(), ...updateData };

    // ✅ Re-check profile completion with merged data
    const hasAllBasicFields = mergedData.age && mergedData.gender && mergedData.stream && mergedData.sscMarks;
    const hasAcademicMarks = mergedData.isDiplomaStudent ? mergedData.diplomaMarks : mergedData.hscMarks;
    const hasProfileData =
      mergedData.cgpa !== undefined &&
      mergedData.cgpa !== null &&
      mergedData.attendance !== undefined &&
      mergedData.attendance !== null &&
      mergedData.internships !== undefined &&
      mergedData.internships !== null &&
      mergedData.historyOfBacklogs !== undefined &&
      mergedData.historyOfBacklogs !== null;

    if (hasAllBasicFields && hasAcademicMarks && hasProfileData) {
      updateData.profileCompleted = true;
      console.log("[PROFILE UPDATE] Profile is now complete");
    }

    // Update using findOneAndUpdate with runValidators
    const updatedUser = await User.findOneAndUpdate(
      { clerkUserId },
      updateData,
      { new: true, runValidators: true }
    );

    // ✅ DEBUG: Log updated data
    console.log("[PROFILE UPDATE] Profile updated successfully:", {
      cgpa: updatedUser.cgpa,
      attendance: updatedUser.attendance,
      internships: updatedUser.internships,
      historyOfBacklogs: updatedUser.historyOfBacklogs,
      profileCompleted: updatedUser.profileCompleted,
    });

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        age: updatedUser.age,
        gender: updatedUser.gender,
        stream: updatedUser.stream,
        hostel: updatedUser.hostel,
        sscMarks: updatedUser.sscMarks,
        hscMarks: updatedUser.hscMarks,
        diplomaMarks: updatedUser.diplomaMarks,
        isDiplomaStudent: updatedUser.isDiplomaStudent,
        cgpa: updatedUser.cgpa,
        attendance: updatedUser.attendance,
        internships: updatedUser.internships,
        historyOfBacklogs: updatedUser.historyOfBacklogs,
        profileCompleted: updatedUser.profileCompleted,
        collegeEmail: updatedUser.collegeEmail,
      },
    });
  } catch (err) {
    console.error("[PROFILE UPDATE] ERROR:", err);
    console.error("[PROFILE UPDATE] Full error details:", err.message, err.errors);

    // ✅ IMPROVED: Return specific validation errors
    if (err.name === "ValidationError") {
      const validationErrors = {};
      for (const field in err.errors) {
        validationErrors[field] = err.errors[field].message;
      }
      console.error("[PROFILE UPDATE] Validation errors:", validationErrors);
      return res.status(400).json({
        message: "Validation error",
        errors: validationErrors,
      });
    }

    res.status(500).json({
      message: "Server error",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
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



