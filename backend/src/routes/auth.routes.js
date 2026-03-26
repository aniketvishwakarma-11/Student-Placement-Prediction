// backend/src/routes/auth.routes.js
const express = require("express");
const router = express.Router();
const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const { createUser, getCurrentUser, updateProfile, setCookie, logout } = require("../controllers/auth.controller");

// Public routes (no auth required)
router.post("/create-user", verifyFirebaseToken, createUser);
router.post("/set-cookie", verifyFirebaseToken, setCookie);
router.post("/logout", logout); // No auth required for logout

// Protected routes (auth required)
router.get("/me", verifyFirebaseToken, getCurrentUser);
router.put("/profile", verifyFirebaseToken, updateProfile);

module.exports = router;
