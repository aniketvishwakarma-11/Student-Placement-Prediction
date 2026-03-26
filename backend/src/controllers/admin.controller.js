const User = require("../models/User");
const MentorStudent = require("../models/MentorStudent");
const { auth } = require("../config/firebase");

// Builds a human-friendly display name from an email local-part, e.g., "john.doe" -> "John Doe"
const buildDisplayNameFromEmail = (email) => {
  if (!email || typeof email !== "string") return null;
  const local = email.split("@")[0] || "";
  if (!local) return null;
  const parts = local
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1));
  if (!parts.length) return null;
  return parts.join(" ");
};

// ============================================
// 👥 USER ACCOUNT MANAGEMENT
// ============================================

exports.createAccount = async (req, res) => {
  try {
    const { clerkUserId, role, tpoCode, mentorName } = req.body;
    const adminClerkId = req.clerkUserId;

    // Validate input
    if (!clerkUserId || !role) {
      return res.status(400).json({ message: "Missing required fields: clerkUserId, role" });
    }

    // TPO code validation
    if (role === "tpo" && tpoCode !== process.env.TPO_SECRET_CODE) {
      return res.status(401).json({ message: "Invalid TPO code" });
    }

    // Mentor name validation
    if (role === "mentor") {
      const validMentors = ["Aniket Vishwakarma", "Rashi Tirpude", "Sanjana Kamble", "Nikhil Thange", "Bharat Gogurla"];
      if (!mentorName || !validMentors.includes(mentorName)) {
        return res.status(400).json({ message: "Invalid or missing mentor name" });
      }
    }

    // Check if user already exists
    const existingUser = await User.findOne({ clerkUserId });
    if (existingUser) {
      return res.status(409).json({ message: "User with this Clerk ID already exists" });
    }

    // Try to pull profile info from Firebase to prefill email/display name
    let firebaseProfile = {};
    try {
      const fbUser = await auth.getUser(clerkUserId);
      firebaseProfile = {
        email: fbUser.email || undefined,
        displayName: fbUser.displayName || undefined,
      };
    } catch (fetchErr) {
      console.warn("[ADMIN CREATE ACCOUNT] Firebase user lookup failed", fetchErr?.message);
    }

    // Create new user
    const newUser = new User({
      clerkUserId,
      role,
      status: "active",
      createdBy: adminClerkId,
      ...firebaseProfile,
      ...(role === "mentor" && { mentorName }),
    });

    await newUser.save();

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        _id: newUser._id,
        clerkUserId: newUser.clerkUserId,
        role: newUser.role,
        status: newUser.status,
        displayName: newUser.displayName,
        email: newUser.email,
        collegeEmail: newUser.collegeEmail,
        ...(role === "mentor" && { mentorName: newUser.mentorName }),
      },
    });
  } catch (err) {
    console.error("[ADMIN CREATE ACCOUNT] ERROR:", err);
    res.status(500).json({ message: "Server error", details: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { role, status, limit = 50, page = 1, search } = req.query;

    const limitNum = parseInt(limit, 10) || 50;
    const pageNum = parseInt(page, 10) || 1;

    // Build filter
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { email: { $regex: search, $options: "i" } },
        { collegeEmail: { $regex: search, $options: "i" } },
      ];
    }

    // Calculate pagination
    const skip = (pageNum - 1) * limitNum;

    // Get users
    const users = await User.find(filter)
      .select("clerkUserId role status mentorName displayName email collegeEmail profileCompleted createdAt createdBy")
      .limit(limitNum)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean();

    // Backfill displayName/email from Firebase for accounts missing them (e.g., TPOs created before data existed)
    const enrichedUsersResult = await Promise.allSettled(
      users.map(async (user) => {
        // Apply a cheap fallback display name if Firebase data is unavailable but email exists
        if (!user.displayName && user.email) {
          const fallbackDisplay = buildDisplayNameFromEmail(user.email);
          if (fallbackDisplay) {
            const updated = await User.findByIdAndUpdate(
              user._id,
              { displayName: fallbackDisplay },
              { new: true }
            )
              .select("clerkUserId role status mentorName displayName email collegeEmail profileCompleted createdAt createdBy")
              .lean();
            if (updated) return updated;
            return { ...user, displayName: fallbackDisplay };
          }
        }

        // Only attempt Firebase backfill when we actually need data and the UID looks valid
        const needsBackfill = !user.email || !user.displayName;
        const rawUid = user.clerkUserId;
        const uid = typeof rawUid === "string" ? rawUid.trim() : "";
        const isLikelyFirebaseUid = uid && uid.length <= 128 && !uid.startsWith("user_");

        if (!needsBackfill || !isLikelyFirebaseUid) {
          return user;
        }

        try {
          const fbUser = await auth.getUser(uid);
          const email = fbUser.email || user.email;
          const displayName = fbUser.displayName || user.displayName;

          if (email || displayName) {
            const updated = await User.findByIdAndUpdate(
              user._id,
              {
                ...(email && { email }),
                ...(displayName && { displayName }),
              },
              { new: true }
            )
              .select("clerkUserId role status mentorName displayName email collegeEmail profileCompleted createdAt createdBy")
              .lean();

            return updated || user;
          }
        } catch (lookupErr) {
          // Skip backfill failures (e.g., deleted Firebase account) but keep returning the user
          console.warn("[ADMIN GET USERS] Firebase lookup failed for", uid, lookupErr?.message);
        }

        return user;
      })
    );

    const enrichedUsers = enrichedUsersResult.map((result, idx) => {
      if (result.status === "fulfilled" && result.value) return result.value;
      return users[idx];
    });

    // Get total count for pagination
    const totalCount = await User.countDocuments(filter);

    res.json({
      success: true,
      data: enrichedUsers,
      pagination: {
        total: totalCount,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(totalCount / limitNum),
      },
    });
  } catch (err) {
    console.error("[ADMIN GET USERS] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select(
      "clerkUserId role status mentorName profileCompleted age gender stream hostel createdAt createdBy"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ success: true, data: user });
  } catch (err) {
    console.error("[ADMIN GET USER] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({ message: "Invalid status. Must be 'active' or 'inactive'" });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).select("clerkUserId role status mentorName displayName email collegeEmail");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      success: true,
      message: `User status updated to ${status}`,
      data: user,
    });
  } catch (err) {
    console.error("[ADMIN UPDATE STATUS] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Also delete related mentor-student assignments
    await MentorStudent.deleteMany({
      $or: [{ mentorId: id }, { studentId: id }],
    });

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (err) {
    console.error("[ADMIN DELETE USER] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ============================================
// 👨‍🏫 MENTOR-STUDENT ASSIGNMENTS
// ============================================

exports.assignMentorToStudent = async (req, res) => {
  try {
    const { mentorId, studentId } = req.body;
    const adminClerkId = req.clerkUserId;

    if (!mentorId || !studentId) {
      return res.status(400).json({ message: "Missing mentorId or studentId" });
    }

    // Verify mentor exists and has mentor role
    const mentor = await User.findById(mentorId);
    if (!mentor || mentor.role !== "mentor") {
      return res.status(404).json({ message: "Mentor not found" });
    }

    // Verify student exists and has student role
    const student = await User.findById(studentId);
    if (!student || student.role !== "student") {
      return res.status(404).json({ message: "Student not found" });
    }

    // Check if assignment already exists
    const existingAssignment = await MentorStudent.findOne({ mentorId, studentId });
    if (existingAssignment) {
      return res.status(409).json({ message: "Assignment already exists for this mentor-student pair" });
    }

    // Create assignment
    const assignment = new MentorStudent({
      mentorId,
      studentId,
      status: "pending",
      assignedBy: adminClerkId,
      assignedDate: new Date(),
    });

    await assignment.save();

    // Populate for response
    await assignment.populate("mentorId", "clerkUserId mentorName");
    await assignment.populate("studentId", "clerkUserId");

    res.status(201).json({
      success: true,
      message: "Mentor assigned to student (pending approval)",
      data: assignment,
    });
  } catch (err) {
    console.error("[ADMIN ASSIGN MENTOR] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAssignments = async (req, res) => {
  try {
    const { status, mentorId, studentId, limit = 50, page = 1 } = req.query;

    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (mentorId) filter.mentorId = mentorId;
    if (studentId) filter.studentId = studentId;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get assignments
    const assignments = await MentorStudent.find(filter)
      .populate("mentorId", "clerkUserId mentorName email collegeEmail displayName role")
      .populate("studentId", "clerkUserId role email collegeEmail displayName")
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ assignedDate: -1 });

    // Get total count
    const totalCount = await MentorStudent.countDocuments(filter);

    res.json({
      success: true,
      data: assignments,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCount / limit),
      },
    });
  } catch (err) {
    console.error("[ADMIN GET ASSIGNMENTS] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateAssignmentStatus = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { status } = req.body;

    const validStatuses = ["pending", "approved", "rejected", "active"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const assignment = await MentorStudent.findByIdAndUpdate(
      assignmentId,
      {
        status,
        ...(status === "approved" && { approvalDate: new Date() }),
        ...(status === "active" && { approvalDate: new Date() }),
      },
      { new: true }
    )
      .populate("mentorId", "clerkUserId mentorName")
      .populate("studentId", "clerkUserId");

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.json({
      success: true,
      message: `Assignment status updated to ${status}`,
      data: assignment,
    });
  } catch (err) {
    console.error("[ADMIN UPDATE ASSIGNMENT] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await MentorStudent.findByIdAndDelete(assignmentId);

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.json({
      success: true,
      message: "Assignment deleted successfully",
    });
  } catch (err) {
    console.error("[ADMIN DELETE ASSIGNMENT] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

