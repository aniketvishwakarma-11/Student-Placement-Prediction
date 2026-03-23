const router = require("express").Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const company = require("../controllers/company.controller");

// ============================================
// 🏢 TPO ENDPOINTS (require tpo role)
// ============================================

router.post("/", auth, requireRole("tpo"), company.createCompany);

router.get("/", auth, requireRole("tpo"), company.getCompanies);

router.get("/:id", auth, requireRole("tpo"), company.getCompany);

router.put("/:id", auth, requireRole("tpo"), company.updateCompany);

router.delete("/:id", auth, requireRole("tpo"), company.deleteCompany);

// ============================================
// 📊 ANALYTICS (tpo only)
// ============================================

router.get("/stats/overview", auth, requireRole("tpo"), company.getCompanyStats);

// ============================================
// 👨‍🎓 STUDENT ENDPOINTS (any authenticated user)
// ============================================

router.get("/eligible/list", auth, company.getEligibleCompanies);

router.post("/resources", auth, company.getAIResources);

module.exports = router;
