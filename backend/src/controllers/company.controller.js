const Company = require("../models/Company");
const User = require("../models/User");
const StudentOpportunity = require("../models/StudentOpportunity");

// ============================================
// 🎯 ELIGIBILITY MATCHING LOGIC
// ============================================

/**
 * Check if a student meets all company eligibility criteria
 */
const isStudentEligible = async (student, company) => {
  const criteria = company.eligibilityCriteria;
  const matchReasons = {};

  try {
    // 1️⃣ CHECK CGPA
    if (student.cgpa !== undefined && student.cgpa !== null) {
      const cgpaOk =
        student.cgpa >= criteria.cgpaMin && student.cgpa <= criteria.cgpaMax;
      matchReasons.cgpa = cgpaOk;
      if (!cgpaOk) return { eligible: false, matchReasons };
    }

    // 2️⃣ CHECK STREAM
    if (criteria.streams && criteria.streams.length > 0) {
      const streamOk = criteria.streams.includes(student.stream);
      matchReasons.stream = streamOk;
      if (!streamOk) return { eligible: false, matchReasons };
    }

    // 3️⃣ CHECK ATTENDANCE
    if (student.attendance !== undefined && student.attendance !== null) {
      const attendanceOk = student.attendance >= criteria.attendanceMin;
      matchReasons.attendance = attendanceOk;
      if (!attendanceOk) return { eligible: false, matchReasons };
    }

    // 4️⃣ CHECK BACKLOGS
    if (
      student.historyOfBacklogs !== undefined &&
      student.historyOfBacklogs !== null
    ) {
      const backlogsOk = student.historyOfBacklogs <= criteria.maxBacklogsAllowed;
      matchReasons.backlogs = backlogsOk;
      if (!backlogsOk) return { eligible: false, matchReasons };
    }

    // 5️⃣ CHECK INTERNSHIPS
    if (student.internships !== undefined && student.internships !== null) {
      const internshipsOk = student.internships >= criteria.minInternships;
      matchReasons.internships = internshipsOk;
      if (!internshipsOk) return { eligible: false, matchReasons };
    }

    // 6️⃣ CHECK ACADEMIC PERCENTAGES (optional filters)
    if (criteria.sscMin !== null && student.sscMarks !== undefined) {
      const sscOk = student.sscMarks >= criteria.sscMin;
      matchReasons.sscMarks = sscOk;
      if (!sscOk) return { eligible: false, matchReasons };
    }

    if (criteria.hscMin !== null && student.hscMarks !== undefined) {
      const hscOk = student.hscMarks >= criteria.hscMin;
      matchReasons.hscMarks = hscOk;
      if (!hscOk) return { eligible: false, matchReasons };
    }

    // ✅ ALL CHECKS PASSED
    return { eligible: true, matchReasons };
  } catch (error) {
    console.error("Eligibility check error:", error);
    return { eligible: false, matchReasons, error: error.message };
  }
};

// ============================================
// 🏢 TPO: CREATE COMPANY
// ============================================

exports.createCompany = async (req, res) => {
  try {
    const clerkUserId = req.clerkUserId;
    const {
      name,
      visitDate,
      salary,
      description,
      website,
      contactEmail,
      cgpaMin,
      cgpaMax,
      sscMin,
      hscMin,
      streams,
      attendanceMin,
      maxBacklogsAllowed,
      minInternships,
    } = req.body;

    // ✅ VALIDATION
    if (!name || !visitDate) {
      return res
        .status(400)
        .json({ message: "Company name and visit date are required" });
    }

    // ✅ BUILD ELIGIBILITY CRITERIA
    const company = await Company.create({
      name: name.trim(),
      visitDate: new Date(visitDate),
      salary: salary || null,
      description: description || null,
      website: website || null,
      contactEmail: contactEmail || null,

      eligibilityCriteria: {
        cgpaMin: cgpaMin !== undefined ? cgpaMin : 0,
        cgpaMax: cgpaMax !== undefined ? cgpaMax : 10,
        sscMin: sscMin || null,
        hscMin: hscMin || null,
        streams: streams && streams.length > 0 ? streams : ["CS", "IT", "MECHATRONICS", "AIML", "ECS"],
        attendanceMin: attendanceMin !== undefined ? attendanceMin : 0,
        maxBacklogsAllowed: maxBacklogsAllowed !== undefined ? maxBacklogsAllowed : 0,
        minInternships: minInternships !== undefined ? minInternships : 0,
      },

      createdBy: clerkUserId,
      status: "active",
    });

    res.status(201).json({
      message: "Company created successfully",
      company,
    });
  } catch (error) {
    console.error("CREATE COMPANY ERROR:", error);
    res.status(500).json({ message: "Failed to create company", error: error.message });
  }
};

// ============================================
// 🏢 TPO: GET ALL COMPANIES (Created by TPO)
// ============================================

exports.getCompanies = async (req, res) => {
  try {
    const clerkUserId = req.clerkUserId;

    const companies = await Company.find({ createdBy: clerkUserId })
      .sort({ visitDate: 1 })
      .lean();

    // 📊 ADD ELIGIBLE STUDENT COUNT
    const enriched = await Promise.all(
      companies.map(async (company) => {
        const eligibleCount = await StudentOpportunity.countDocuments({
          companyId: company._id,
          isEligible: true,
        });

        return {
          ...company,
          eligibleStudentCount: eligibleCount,
        };
      })
    );

    res.json(enriched);
  } catch (error) {
    console.error("GET COMPANIES ERROR:", error);
    res.status(500).json({ message: "Failed to fetch companies", error: error.message });
  }
};

// ============================================
// 🏢 TPO: GET SINGLE COMPANY
// ============================================

exports.getCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const clerkUserId = req.clerkUserId;

    const company = await Company.findOne({
      _id: id,
      createdBy: clerkUserId,
    });

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    res.json(company);
  } catch (error) {
    console.error("GET COMPANY ERROR:", error);
    res.status(500).json({ message: "Failed to fetch company", error: error.message });
  }
};

// ============================================
// 🏢 TPO: UPDATE COMPANY
// ============================================

exports.updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const clerkUserId = req.clerkUserId;
    const {
      name,
      visitDate,
      salary,
      description,
      website,
      contactEmail,
      cgpaMin,
      cgpaMax,
      sscMin,
      hscMin,
      streams,
      attendanceMin,
      maxBacklogsAllowed,
      minInternships,
      status,
    } = req.body;

    // ✅ AUTHORIZATION CHECK
    const company = await Company.findOne({
      _id: id,
      createdBy: clerkUserId,
    });

    if (!company) {
      return res.status(404).json({ message: "Company not found or unauthorized" });
    }

    // ✅ UPDATE FIELDS
    if (name !== undefined) company.name = name.trim();
    if (visitDate !== undefined) company.visitDate = new Date(visitDate);
    if (salary !== undefined) company.salary = salary;
    if (description !== undefined) company.description = description;
    if (website !== undefined) company.website = website;
    if (contactEmail !== undefined) company.contactEmail = contactEmail;
    if (status !== undefined && ["active", "closed", "archived"].includes(status))
      company.status = status;

    // ✅ UPDATE ELIGIBILITY CRITERIA
    if (cgpaMin !== undefined) company.eligibilityCriteria.cgpaMin = cgpaMin;
    if (cgpaMax !== undefined) company.eligibilityCriteria.cgpaMax = cgpaMax;
    if (sscMin !== undefined) company.eligibilityCriteria.sscMin = sscMin;
    if (hscMin !== undefined) company.eligibilityCriteria.hscMin = hscMin;
    if (streams !== undefined) company.eligibilityCriteria.streams = streams;
    if (attendanceMin !== undefined) company.eligibilityCriteria.attendanceMin = attendanceMin;
    if (maxBacklogsAllowed !== undefined)
      company.eligibilityCriteria.maxBacklogsAllowed = maxBacklogsAllowed;
    if (minInternships !== undefined) company.eligibilityCriteria.minInternships = minInternships;

    await company.save();

    res.json({
      message: "Company updated successfully",
      company,
    });
  } catch (error) {
    console.error("UPDATE COMPANY ERROR:", error);
    res.status(500).json({ message: "Failed to update company", error: error.message });
  }
};

// ============================================
// 🏢 TPO: DELETE/ARCHIVE COMPANY
// ============================================

exports.deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const clerkUserId = req.clerkUserId;

    // ✅ AUTHORIZATION CHECK
    const company = await Company.findOne({
      _id: id,
      createdBy: clerkUserId,
    });

    if (!company) {
      return res.status(404).json({ message: "Company not found or unauthorized" });
    }

    // 🔒 SOFT DELETE: Archive instead of removing
    company.status = "archived";
    await company.save();

    res.json({ message: "Company archived successfully" });
  } catch (error) {
    console.error("DELETE COMPANY ERROR:", error);
    res.status(500).json({ message: "Failed to delete company", error: error.message });
  }
};

// ============================================
// 👨‍🎓 STUDENT: GET ELIGIBLE COMPANIES
// ============================================

exports.getEligibleCompanies = async (req, res) => {
  try {
    const clerkUserId = req.clerkUserId;

    // 1️⃣ GET STUDENT PROFILE
    const student = await User.findOne({ clerkUserId });

    if (!student || student.role !== "student") {
      return res.status(403).json({ message: "Only students can view this" });
    }

    // 2️⃣ GET ALL ACTIVE COMPANIES
    const companies = await Company.find({ status: "active" })
      .sort({ visitDate: 1 })
      .lean();

    if (companies.length === 0) {
      return res.json([]); // 📭 No companies available
    }

    // 3️⃣ CHECK ELIGIBILITY FOR EACH COMPANY
    const eligibleCompanies = [];

    for (const company of companies) {
      const { eligible, matchReasons } = await isStudentEligible(student, company);

      if (eligible) {
        eligibleCompanies.push({
          ...company,
          eligibilityDetails: matchReasons,
        });

        // 📊 LOG MATCH to StudentOpportunity (optional, for analytics)
        try {
          await StudentOpportunity.findOneAndUpdate(
            { clerkUserId, companyId: company._id },
            {
              clerkUserId,
              companyId: company._id,
              isEligible: true,
              matchReasons,
              matchedAt: new Date(),
            },
            { upsert: true, new: true }
          );
        } catch (err) {
          console.warn("Failed to log StudentOpportunity:", err.message);
        }
      }
    }

    res.json(eligibleCompanies);
  } catch (error) {
    console.error("GET ELIGIBLE COMPANIES ERROR:", error);
    res.status(500).json({ message: "Failed to fetch eligible companies", error: error.message });
  }
};

// ============================================
// 📊 STUDENT: GET STATS (How many eligible for each company)
// ============================================

exports.getCompanyStats = async (req, res) => {
  try {
    const clerkUserId = req.clerkUserId;

    // 🔒 VERIFY TPO
    const user = await User.findOne({ clerkUserId });
    if (user?.role !== "tpo") {
      return res.status(403).json({ message: "Only TPOs can view stats" });
    }

    // 📊 GET STATS
    const stats = await StudentOpportunity.aggregate([
      {
        $group: {
          _id: "$companyId",
          eligibleCount: {
            $sum: { $cond: ["$isEligible", 1, 0] },
          },
          totalMatches: {
            $sum: 1,
          },
        },
      },
      {
        $lookup: {
          from: "companies",
          localField: "_id",
          foreignField: "_id",
          as: "company",
        },
      },
      {
        $unwind: "$company",
      },
      {
        $match: {
          "company.createdBy": clerkUserId,
        },
      },
    ]);

    res.json(stats);
  } catch (error) {
    console.error("GET COMPANY STATS ERROR:", error);
    res.status(500).json({ message: "Failed to fetch stats", error: error.message });
  }
};

// ============================================
// 📚 STUDENT: GET AI-RECOMMENDED RESOURCES FOR COMPANY
// ============================================

exports.getAIResources = async (req, res) => {
  try {
    const clerkUserId = req.clerkUserId;
    const { companyId, companyName, eligibilityDetails } = req.body;

    // 🔒 VERIFY STUDENT
    const student = await User.findOne({ clerkUserId });
    if (!student || student.role !== "student") {
      return res.status(403).json({ message: "Only students can access resources" });
    }

    // ✅ VERIFY COMPANY EXISTS
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    // 🤖 USE AI TO GENERATE RESOURCES
    const { orchestrateGenerateResources } = require("../services/aiOrchestrator");
    
    const aiResponse = await orchestrateGenerateResources({
      companyName: companyName || company.name,
      companyDescription: company.description,
      eligibilityDetails,
      studentProfile: {
        cgpa: student.cgpa,
        stream: student.stream,
        skills: student.skills || [],
        internships: student.internships,
      },
    });

    res.json({
      message: "Resources fetched successfully",
      resources: aiResponse.resources || [],
      model: aiResponse.model,
    });
  } catch (error) {
    console.error("GET AI RESOURCES ERROR:", error);
    res.status(500).json({
      error: error.message || "Failed to fetch AI resources",
    });
  }
};
