const User = require("../models/User");
const MentorStudent = require("../models/MentorStudent");
const Prediction = require("../models/Prediction");
const ResumeProfile = require("../models/ResumeProfile");

// ============================================
// 👨‍🏫 MENTOR DASHBOARD
// ============================================

exports.getMyStudents = async (req, res) => {
  try {
    const mentorId = req.user._id;

    // Get all active mentor-student assignments for this mentor
    let assignments = await MentorStudent.find({
      mentorId,
      status: "active",
    })
      .populate(
        "studentId",
        "clerkUserId displayName email collegeEmail age gender stream hostel profileCompleted"
      )
      .sort({ assignedDate: -1 });

    // Backfill missing assignment documents using User.assignedMentor
    if (assignments.length === 0) {
        const studentsWithMentor = await User.find({ role: "student", assignedMentor: mentorId }).select(
        "clerkUserId displayName email collegeEmail age gender stream hostel profileCompleted"
      );

      if (studentsWithMentor.length > 0) {
        const upserted = await Promise.all(
          studentsWithMentor.map(async (student) => {
            const doc = await MentorStudent.findOneAndUpdate(
              { mentorId, studentId: student._id },
              {
                $setOnInsert: { assignedDate: new Date() },
                $set: { status: "active", approvalDate: new Date() },
              },
              { new: true, upsert: true }
            ).populate("studentId", "clerkUserId age gender stream hostel profileCompleted");
            return doc;
          })
        );

        assignments = upserted.filter(Boolean).sort((a, b) => b.assignedDate - a.assignedDate);
      }
    }

    // Return early if no students assigned
    if (assignments.length === 0) {
      return res.json({
        success: true,
        data: [],
        count: 0,
      });
    }

    // Extract clerkUserIds for prediction lookup
    const clerkUserIds = assignments
      .map((a) => a.studentId?.clerkUserId)
      .filter(Boolean);

    // Get latest prediction for each student (using clerkUserId)
    const predictions = await Prediction.find({ 
      clerkUserId: { $in: clerkUserIds } 
    })
      .select("clerkUserId probability academic_probability createdAt")
      .sort({ createdAt: -1 })
      .lean();

    // Create a map for quick lookup by clerkUserId
    const predictionMap = {};
    predictions.forEach((pred) => {
      if (!predictionMap[pred.clerkUserId]) {
        predictionMap[pred.clerkUserId] = {
          clerkUserId: pred.clerkUserId,
          predictionScore: pred.academic_probability ?? pred.probability ?? null,
          placementProbability: pred.probability ?? null,
          createdAt: pred.createdAt,
        };
      }
    });

    // Enhance student data with predictions
    const studentsWithData = assignments.map((assignment) => ({
      assignmentId: assignment._id,
      student: assignment.studentId,
      latestPrediction: predictionMap[assignment.studentId.clerkUserId] || null,
      assignedDate: assignment.assignedDate,
    }));

    res.json({
      success: true,
      data: studentsWithData,
      count: studentsWithData.length,
    });
  } catch (err) {
    console.error("[MENTOR GET STUDENTS] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getStudentDetails = async (req, res) => {
  try {
    const { studentId } = req.params;
    const mentorId = req.user._id;

    // Verify mentor has access to this student
    const assignment = await MentorStudent.findOne({
      mentorId,
      studentId,
      status: "active",
    });

    if (!assignment) {
      return res.status(403).json({ message: "Access denied: Not assigned to this student" });
    }

    // Get student details
    const student = await User.findById(studentId).select(
      "clerkUserId displayName email collegeEmail age gender stream hostel profileCompleted cgpa attendance internships historyOfBacklogs"
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Get prediction history (using clerkUserId)
    const predictions = await Prediction.find({ clerkUserId: student.clerkUserId })
      .select("probability academic_probability mock_probability createdAt aptitudeScore machineTestScore mockInterviewScore")
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const normalizedPredictions = predictions.map((pred) => ({
      predictionScore: pred.academic_probability ?? pred.probability ?? null,
      placementProbability: pred.probability ?? null,
      aptitudeScore: pred.aptitudeScore ?? null,
      machineTestScore: pred.machineTestScore ?? null,
      mockInterviewScore: pred.mockInterviewScore ?? null,
      createdAt: pred.createdAt,
    }));

    // Get resume profile if exists (using clerkUserId)
    // Normalize resume profile fields for frontend expectations
    const resumeProfileDoc = await ResumeProfile.findOne({ clerkUserId: student.clerkUserId }).lean();

    const resumeProfile = resumeProfileDoc
      ? {
          // Frontend expects `score`; map stored `atsScore` (fallback to legacy `score` if present)
          score: resumeProfileDoc.atsScore ?? resumeProfileDoc.score ?? null,
          // `technicalScore` is optional/legacy; include if present
          technicalScore: resumeProfileDoc.technicalScore ?? null,
          // Provide skills list; prefer skillsMatched if it exists, else fallback to skills array
          skillsMatched: resumeProfileDoc.skillsMatched ?? resumeProfileDoc.skills ?? [],
          projects: resumeProfileDoc.projects ?? null,
          internships: resumeProfileDoc.internships ?? null,
          cgpa: resumeProfileDoc.cgpa ?? null,
          hsc_percentage: resumeProfileDoc.hsc_percentage ?? null,
          ssc_percentage: resumeProfileDoc.ssc_percentage ?? null,
          stream: resumeProfileDoc.stream ?? null,
          createdAt: resumeProfileDoc.createdAt,
          updatedAt: resumeProfileDoc.updatedAt,
        }
      : null;

    res.json({
      success: true,
      data: {
        student,
        predictions: normalizedPredictions,
        resumeProfile,
        assignmentInfo: {
          assignedDate: assignment.assignedDate,
          status: assignment.status,
          notes: assignment.notes,
        },
      },
    });
  } catch (err) {
    console.error("[MENTOR GET STUDENT DETAILS] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ============================================
// 📝 MENTOR FEEDBACK & NOTES
// ============================================

exports.addFeedback = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { notes } = req.body;
    const mentorId = req.user._id;

    if (!notes) {
      return res.status(400).json({ message: "Notes are required" });
    }

    // Verify mentor has access
    const assignment = await MentorStudent.findOne({
      mentorId,
      studentId,
      status: "active",
    });

    if (!assignment) {
      return res.status(403).json({ message: "Access denied: Not assigned to this student" });
    }

    // Update assignment with notes
    const updated = await MentorStudent.findByIdAndUpdate(
      assignment._id,
      { notes },
      { new: true }
    )
      .populate("mentorId", "clerkUserId mentorName")
      .populate("studentId", "clerkUserId");

    res.json({
      success: true,
      message: "Feedback added successfully",
      data: updated,
    });
  } catch (err) {
    console.error("[MENTOR ADD FEEDBACK] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getFeedback = async (req, res) => {
  try {
    const { studentId } = req.params;
    const mentorId = req.user._id;

    // Verify mentor has access
    const assignment = await MentorStudent.findOne({
      mentorId,
      studentId,
      status: "active",
    });

    if (!assignment) {
      return res.status(403).json({ message: "Access denied: Not assigned to this student" });
    }

    res.json({
      success: true,
      data: {
        studentId,
        notes: assignment.notes || null,
        lastUpdated: assignment.updatedAt,
      },
    });
  } catch (err) {
    console.error("[MENTOR GET FEEDBACK] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ============================================
// 📊 MENTOR ANALYTICS
// ============================================

exports.getMentorDashboard = async (req, res) => {
  try {
    const mentorId = req.user._id;

    // Get student details for this mentor
    const assignments = await MentorStudent.find({
      mentorId,
      status: "active",
    })
      .populate("studentId", "clerkUserId displayName email collegeEmail")
      .lean();

    // Return early if no students
    if (assignments.length === 0) {
      return res.json({
        success: true,
        data: {
          stats: {
            totalStudents: 0,
            likelyToPlaced: 0,
            placementRate: 0,
            avgPlacementProbability: 0,
          },
        },
      });
    }

    // Extract clerkUserIds for prediction lookup
    const clerkUserIds = assignments
      .map((a) => a.studentId?.clerkUserId)
      .filter(Boolean);

    // Get latest predictions for all students (using clerkUserId which is stored in Prediction model)
    const allPredictions = await Prediction.find({
      clerkUserId: { $in: clerkUserIds },
    })
      .select("clerkUserId probability aptitudeScore machineTestScore mockInterviewScore createdAt")
      .sort({ createdAt: -1 })
      .lean();

    // Pick latest prediction per student
    const latestPredictionMap = {};
    allPredictions.forEach((p) => {
      if (!latestPredictionMap[p.clerkUserId]) {
        latestPredictionMap[p.clerkUserId] = p;
      }
    });

    // Calculate stats using only the latest prediction per student
    const latestPredictions = Object.values(latestPredictionMap);

    const placedStudents = latestPredictions.filter(
      (p) => (p.probability ?? 0) >= 0.5
    ).length;

    const avgPlacementProbability =
      latestPredictions.length > 0
        ? latestPredictions.reduce((sum, p) => sum + (p.probability || 0), 0) /
          latestPredictions.length
        : 0;

    // Build student summaries for dashboard
    const students = assignments.map((assignment) => {
      const latest = latestPredictionMap[assignment.studentId.clerkUserId];
      return {
        clerkUserId: assignment.studentId.clerkUserId,
        name:
          assignment.studentId.displayName ||
          assignment.studentId.email ||
          assignment.studentId.collegeEmail ||
          assignment.studentId.clerkUserId,
        email: assignment.studentId.email || assignment.studentId.collegeEmail || "N/A",
        collegeEmail: assignment.studentId.collegeEmail || null,
        probability: latest?.probability ?? null,
        aptitudeScore: latest?.aptitudeScore ?? null,
        machineTestScore: latest?.machineTestScore ?? null,
        mockInterviewScore: latest?.mockInterviewScore ?? null,
        createdAt: latest?.createdAt ?? null,
      };
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalStudents: assignments.length,
          likelyToPlaced: placedStudents,
          placementRate: assignments.length > 0 ? (placedStudents / assignments.length) * 100 : 0,
          avgPlacementProbability: Math.round(avgPlacementProbability * 100),
        },
        students,
      },
    });
  } catch (err) {
    console.error("[MENTOR GET DASHBOARD] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ============================================
// 🔍 MENTOR PROFILE INFO
// ============================================

exports.getMentorProfile = async (req, res) => {
  try {
    const mentor = await User.findById(req.user._id).select(
      "clerkUserId mentorName role status createdAt email collegeEmail displayName"
    );

    if (!mentor) {
      return res.status(404).json({ message: "Mentor not found" });
    }

    res.json({
      success: true,
      data: mentor,
    });
  } catch (err) {
    console.error("[MENTOR GET PROFILE] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Get all students assigned to this mentor (new system using assignedMentor field)
 */
exports.getAssignedStudents = async (req, res) => {
  try {
    const mentorId = req.user._id;

    // Get all students where assignedMentor = this mentor's _id
    const students = await User.find({
      role: "student",
      assignedMentor: mentorId,
    })
      .select("clerkUserId email age gender stream profileCompleted cgpa attendance internships")
      .sort({ createdAt: -1 })
      .lean();

    // Return early if no students assigned
    if (students.length === 0) {
      return res.json({
        success: true,
        data: [],
        count: 0,
      });
    }

    // Get latest predictions for each student (using clerkUserId)
    const clerkUserIds = students.map((s) => s.clerkUserId).filter(Boolean);
    const predictions = await Prediction.find({ clerkUserId: { $in: clerkUserIds } })
      .select("clerkUserId predictionScore placementProbability createdAt")
      .sort({ createdAt: -1 })
      .lean();

    // Create prediction map by clerkUserId
    const predictionMap = {};
    predictions.forEach((pred) => {
      if (!predictionMap[pred.clerkUserId]) {
        predictionMap[pred.clerkUserId] = pred;
      }
    });

    // Combine student data with predictions
    const studentsWithPredictions = students.map((student) => ({
      id: student._id,
      clerkUserId: student.clerkUserId,
      email: student.email,
      age: student.age,
      gender: student.gender,
      stream: student.stream,
      profileCompleted: student.profileCompleted,
      academicData: {
        cgpa: student.cgpa,
        attendance: student.attendance,
        internships: student.internships,
      },
      latestPrediction: predictionMap[student.clerkUserId] || null,
    }));

    res.json({
      success: true,
      data: studentsWithPredictions,
      count: studentsWithPredictions.length,
    });
  } catch (err) {
    console.error("[MENTOR GET ASSIGNED STUDENTS] ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};
