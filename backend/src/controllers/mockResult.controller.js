const Papa = require("papaparse");
const XLSX = require("xlsx");
const axios = require("axios");
const User = require("../models/User");
const MockResultBatch = require("../models/MockResultBatch");
const MockResult = require("../models/MockResult");
const Prediction = require("../models/Prediction");
const Notification = require("../models/Notification");
const MentorStudent = require("../models/MentorStudent");

const REQUIRED_HEADERS = [
  "college_id",
  "name",
  "branch",
  "aptitude_marks_out_of_30",
  "machine_test_marks_out_of_20",
  "interview_marks_out_of_100",
  "total_marks_out_of_150",
];

const headerKey = (header) => {
  const value = header === null || header === undefined ? "" : String(header);
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
};

const ensureHeaders = (headers) => {
  const missing = REQUIRED_HEADERS.filter((h) => !headers.includes(h));
  if (missing.length > 0) {
    throw new Error(`Missing headers: ${missing.join(", ")}`);
  }
};

const normalizeRows = (rows) =>
  rows.map((row) => {
    const normalized = {};
    Object.keys(row || {}).forEach((key) => {
      normalized[headerKey(key)] = row[key];
    });
    return normalized;
  });

const parseCsvBuffer = (buffer) => {
  const csvText = buffer.toString("utf-8");
  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: headerKey,
  });

  if (parsed.errors && parsed.errors.length > 0) {
    const firstError = parsed.errors[0];
    throw new Error(`CSV parse error at row ${firstError.row}: ${firstError.message}`);
  }

  const headers = parsed.meta?.fields || [];
  ensureHeaders(headers);
  return parsed.data;
};

const parseXlsxBuffer = (buffer) => {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error("No sheets found in Excel file");
  }
  const sheet = workbook.Sheets[firstSheetName];

  // Read sheet rows as arrays to robustly find the header row (skip title/blank rows)
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });

  let bestHeader = null;
  rows.slice(0, 50).forEach((row, idx) => {
    if (!Array.isArray(row)) return;
    const normalized = row.map((h) => headerKey(h || ""));
    const presentCount = REQUIRED_HEADERS.filter((h) => normalized.includes(h)).length;
    if (!bestHeader || presentCount > bestHeader.presentCount) {
      bestHeader = { idx, normalized, presentCount };
    }
  });

  if (!bestHeader || bestHeader.presentCount === 0) {
    throw new Error("No valid header row found in Excel file");
  }

  const headers = bestHeader.normalized;
  ensureHeaders(headers);

  const dataRows = rows.slice(bestHeader.idx + 1).filter((r) => Array.isArray(r));
  const normalized = dataRows.map((r) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = r[idx];
    });
    return obj;
  });

  return normalized;
};

const parseInputFile = (file) => {
  const name = file.originalname?.toLowerCase() || "";
  const mime = (file.mimetype || "").toLowerCase();
  const isExcel = name.endsWith(".xlsx") || name.endsWith(".xls") || mime.includes("sheet");

  if (isExcel) {
    return parseXlsxBuffer(file.buffer);
  }

  // Default: treat as CSV/plain text
  return parseCsvBuffer(file.buffer);
};

const isProfileComplete = (user) => {
  return (
    user &&
    user.cgpa !== undefined &&
    user.cgpa !== null &&
    user.attendance !== undefined &&
    user.attendance !== null &&
    user.internships !== undefined &&
    user.internships !== null &&
    user.historyOfBacklogs !== undefined &&
    user.historyOfBacklogs !== null
  );
};

const buildMlPayload = (user, scores) => {
  const sscMarks = user.sscMarks;
  const hscMarks = user.isDiplomaStudent ? user.diplomaMarks : user.hscMarks;

  return {
    Age: user.age,
    Gender: user.gender,
    Stream: user.stream,
    Hostel: user.hostel ? 1 : 0,
    SSC_Percentage: sscMarks,
    HSC_Percentage: hscMarks,
    CGPA: user.cgpa,
    Attendance: user.attendance,
    Internships: user.internships,
    HistoryOfBacklogs: user.historyOfBacklogs,
    AptitudeScore: scores.aptitudeScore,
    MachineTestScore: scores.machineTestScore,
    MockInterviewScore: scores.mockInterviewScore,
  };
};

const runPrediction = async (user, scores, batchId = null) => {
  const mlPayload = buildMlPayload(user, scores);
  const mlResponse = await axios.post(
    `${process.env.ML_SERVICE_URL}/predict`,
    mlPayload,
    { timeout: 30000 }
  );

  const { probability, academic_probability, mock_probability, result } = mlResponse.data;

  const prediction = await Prediction.create({
    clerkUserId: user.clerkUserId,
    cgpa: user.cgpa,
    attendance: user.attendance,
    internships: user.internships,
    historyOfBacklogs: user.historyOfBacklogs,
    aptitudeScore: scores.aptitudeScore,
    machineTestScore: scores.machineTestScore,
    mockInterviewScore: scores.mockInterviewScore,
    stream: user.stream,
    gender: user.gender,
    hostel: user.hostel,
    predictionMode: "full",
    probability,
    academic_probability,
    mock_probability,
    result,
    // 🔹 NEW: Track source as "mock" when called from uploadMockResults
    source: batchId ? "mock" : "manual",
    batchId: batchId || null,
  });

  return { prediction, probability, result };
};

exports.uploadMockResults = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "File is required (.csv or .xlsx)" });
    }

    const mockDate = req.body.mockDate ? new Date(req.body.mockDate) : new Date();

    const rows = parseInputFile(req.file);
    const normalizedRows = rows.map((row) => {
      const collegeIdRaw = (row.college_id || "").toString().trim().toLowerCase();
      const collegeId = collegeIdRaw.replace(/\s+/g, "");
      const collegeEmail = collegeId
        ? `${collegeId}@pvppcoe.ac.in`
        : null;

      return {
        collegeId,
        collegeEmail,
        name: row.name?.trim() || null,
        branch: row.branch?.trim() || null,
        aptitudeScore: Number(row.aptitude_marks_out_of_30) || 0,
        machineTestScore: Number(row.machine_test_marks_out_of_20) || 0,
        mockInterviewScore: Number(row.interview_marks_out_of_100) || 0,
        totalScore: Number(row.total_marks_out_of_150) || 0,
      };
    });

    const emails = [...new Set(normalizedRows.map((r) => r.collegeEmail).filter(Boolean))];

    // 🔹 FIX: Make email query case-insensitive using regex
    const emailRegexPatterns = emails.map(email => new RegExp(`^${email}$`, 'i'));
    const users = await User.find({
      collegeEmail: { $in: emailRegexPatterns },
      role: "student"
    }).lean();
    
    const userByEmail = new Map();
    const studentIds = [];
    users.forEach((u) => {
      userByEmail.set((u.collegeEmail || "").toLowerCase(), u);
      studentIds.push(u._id);
    });

    console.log(`📧 EMAIL MATCHING DEBUG: Found ${users.length} users out of ${emails.length} emails from file`);

    const mentorAssignments = await MentorStudent.find({
      studentId: { $in: studentIds },
      status: "active",
    })
      .populate("mentorId", "clerkUserId role")
      .lean();

    const mentorsByStudentId = mentorAssignments.reduce((acc, assignment) => {
      const key = assignment.studentId.toString();
      const mentors = acc.get(key) || [];
      if (assignment.mentorId?.clerkUserId) {
        mentors.push(assignment.mentorId.clerkUserId);
      }
      acc.set(key, mentors);
      return acc;
    }, new Map());

    const batch = await MockResultBatch.create({
      uploadedBy: req.clerkUserId,
      mockDate,
      sourceFileName: req.file.originalname,
      totalRows: normalizedRows.length,
      status: "processing",
    });

    const docs = [];
    const notifications = [];

    let matchedCount = 0;
    let unmatchedCount = 0;
    let failedCount = 0;

    for (const row of normalizedRows) {
      const user = row.collegeEmail
        ? userByEmail.get(row.collegeEmail.toLowerCase())
        : null;

      const baseDoc = {
        batchId: batch._id,
        collegeId: row.collegeId,
        collegeEmail: row.collegeEmail,
        name: row.name,
        branch: row.branch,
        aptitudeScore: row.aptitudeScore,
        machineTestScore: row.machineTestScore,
        mockInterviewScore: row.mockInterviewScore,
        totalScore: row.totalScore,
        mockDate,
      };

      if (!user) {
        unmatchedCount += 1;
        // Debug: log first few unmatched to see pattern
        if (unmatchedCount <= 3) {
          console.log(`❌ UNMATCHED: ${row.name} (${row.collegeEmail}) - not in userByEmail map`);
        }
        docs.push({
          ...baseDoc,
          status: "unmatched",
          errorMessage: "No student found for college email",
        });
        continue;
      }

      console.log(`✅ MATCHED: ${row.name} (${row.collegeEmail}) → ${user.displayName}`);
      matchedCount += 1;

      baseDoc.clerkUserId = user.clerkUserId;
      baseDoc.studentId = user._id;

      if (!isProfileComplete(user)) {
        failedCount += 1;
        docs.push({
          ...baseDoc,
          status: "needs_profile",
          errorMessage: "Student profile is incomplete",
        });
        notifications.push({
          clerkUserId: user.clerkUserId,
          type: "mock_result_needs_profile",
          title: "Update profile to view mock result",
          message: "Please complete your profile to enable placement prediction for the latest mock.",
          batchId: batch._id,
        });
        continue;
      }

      try {
        const { prediction, probability, result } = await runPrediction(user, {
          aptitudeScore: row.aptitudeScore,
          machineTestScore: row.machineTestScore,
          mockInterviewScore: row.mockInterviewScore,
        }, batch._id);  // 🔹 PASS BATCH ID

        docs.push({
          ...baseDoc,
          predictionId: prediction._id,
          probability,
          result,
          status: "completed",
        });

        notifications.push({
          clerkUserId: user.clerkUserId,
          type: "mock_result_published",
          title: "Mock results available",
          message: "Your latest mock results and placement prediction are ready.",
          batchId: batch._id,
        });

        const mentorIds = mentorsByStudentId.get(user._id.toString()) || [];
        mentorIds.forEach((mentorClerkId) => {
          notifications.push({
            clerkUserId: mentorClerkId,
            type: "mock_result_student_published",
            title: "Student mock result uploaded",
            message: `${user.displayName || user.collegeEmail} has a new mock result with prediction ready to review.`,
            batchId: batch._id,
          });
        });
      } catch (err) {
        failedCount += 1;
        docs.push({
          ...baseDoc,
          status: "prediction_failed",
          errorMessage: err.response?.data?.message || err.message || "Prediction failed",
        });
      }
    }

    if (docs.length > 0) {
      const createdMockResults = await MockResult.insertMany(docs);
      
      // 🔹 FIX: Update Predictions with mockResultId for bidirectional linking
      const completedMocks = createdMockResults.filter(mr => mr.status === "completed" && mr.predictionId);
      for (const mockResult of completedMocks) {
        await Prediction.findByIdAndUpdate(mockResult.predictionId, {
          mockResultId: mockResult._id,
        });
      }
      console.log(`✅ UPDATED ${completedMocks.length} Predictions with mockResultId`);
    }

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    await Notification.create({
      recipientRole: "tpo",
      type: "mock_result_batch_uploaded",
      title: "Mock batch processed",
      message: `Processed ${docs.length} rows for mock date ${mockDate.toDateString()}.`,
      batchId: batch._id,
    });

    const status = failedCount > 0 && matchedCount === 0 ? "failed" : "completed";

    const updatedBatch = await MockResultBatch.findByIdAndUpdate(
      batch._id,
      {
        matchedCount,
        unmatchedCount,
        failedCount,
        status,
      },
      { new: true }
    );

    res.json({
      success: true,
      batch: updatedBatch,
      summary: {
        totalRows: normalizedRows.length,
        matchedCount,
        unmatchedCount,
        failedCount,
      },
    });
  } catch (error) {
    console.error("[MOCK UPLOAD] ERROR", error);
    res.status(400).json({ message: error.message || "Upload failed" });
  }
};

exports.getLatestResults = async (req, res) => {
  try {
    const user = await User.findOne({ clerkUserId: req.clerkUserId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const latestBatch = await MockResultBatch.findOne().sort({ createdAt: -1 });
    if (!latestBatch) {
      return res.json({ success: true, data: [] });
    }

    if (user.role === "tpo") {
      const rows = await MockResult.find({ batchId: latestBatch._id })
        .sort({ totalScore: -1 })
        .lean();
      return res.json({ success: true, batch: latestBatch, data: rows });
    }

    if (user.role === "student") {
      // Allow multiple accounts that share the same college ID to view the same mock row
      const collegeEmail = user.collegeEmail || user.email || "";
      const collegeId = collegeEmail.split("@")[0]?.trim().toLowerCase().replace(/\s+/g, "") || null;

      const studentRows = await MockResult.find({
        batchId: latestBatch._id,
        $or: [
          { clerkUserId: req.clerkUserId },
          ...(collegeId ? [{ collegeId }] : []),
        ],
      })
        .sort({ totalScore: -1 })
        .lean();

      return res.json({ success: true, batch: latestBatch, data: studentRows });
    }

    if (user.role === "mentor") {
      const assignments = await MentorStudent.find({
        mentorId: user._id,
        status: "active",
      })
        .select("studentId")
        .lean();

      const studentIds = assignments.map((a) => a.studentId);
      const students = await User.find({ _id: { $in: studentIds } }).select("clerkUserId").lean();
      const clerkIds = students.map((s) => s.clerkUserId);

      const rows = await MockResult.find({
        batchId: latestBatch._id,
        clerkUserId: { $in: clerkIds },
      })
        .sort({ totalScore: -1 })
        .lean();

      return res.json({ success: true, batch: latestBatch, data: rows });
    }

    res.status(403).json({ message: "Access denied" });
  } catch (error) {
    console.error("[MOCK LATEST] ERROR", error);
    res.status(500).json({ message: "Failed to fetch latest results" });
  }
};

exports.getBatchById = async (req, res) => {
  try {
    const { id } = req.params;
    const batch = await MockResultBatch.findById(id);
    if (!batch) {
      return res.status(404).json({ message: "Batch not found" });
    }

    const rows = await MockResult.find({ batchId: id }).sort({ totalScore: -1 }).lean();
    res.json({ success: true, batch, data: rows });
  } catch (error) {
    console.error("[MOCK BATCH] ERROR", error);
    res.status(500).json({ message: "Failed to fetch batch" });
  }
};

// Student history: return all mock results for this student (including multi-account via collegeId)
exports.getStudentHistory = async (req, res) => {
  try {
    const user = await User.findOne({ clerkUserId: req.clerkUserId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role !== "student") {
      return res.status(403).json({ message: "Access denied" });
    }

    const collegeEmail = user.collegeEmail || user.email || "";
    const collegeId = collegeEmail.split("@")[0]?.trim().toLowerCase().replace(/\s+/g, "") || null;

    const rows = await MockResult.find({
      $or: [
        { clerkUserId: req.clerkUserId },
        ...(collegeId ? [{ collegeId }] : []),
      ],
    })
      .sort({ mockDate: -1, createdAt: -1 })
      .lean();

    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error("[MOCK HISTORY] ERROR", error);
    res.status(500).json({ message: "Failed to fetch mock history" });
  }
};
