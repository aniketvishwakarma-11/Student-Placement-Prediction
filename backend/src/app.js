const express = require("express");
const cors = require("cors");
const { verifyFirebaseToken } = require("./middleware/firebaseAuth");
const authRoutes = require("./routes/auth.routes");
const profileRoutes = require("./routes/profile.routes");
const resumeRoutes = require("./routes/resume.routes.js");
const aiRoutes = require("./routes/ai.js");
const aiOrchestrator = require("./services/aiOrchestrator");
const mockResultRoutes = require("./routes/mockResult.routes");
const notificationRoutes = require("./routes/notification.routes");


const app = express();

app.use(cors());
// To this:
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));



app.get("/", (req, res) => {
  res.send("Smart Student Predictor API running");
});

// Auth routes (includes create-user for sign-up)
app.use("/api/auth", authRoutes);

// Protected routes - all require Firebase auth
app.use("/api/profile", verifyFirebaseToken, profileRoutes);
app.use("/api/predict", verifyFirebaseToken, require("./routes/predict.routes"));
app.use("/api/bi", verifyFirebaseToken, require("./routes/bi.routes"));
app.use("/api/resume", verifyFirebaseToken, resumeRoutes);
app.use("/api/ai", verifyFirebaseToken, aiRoutes);
app.use("/api/company", verifyFirebaseToken, require("./routes/company.routes"));
app.use("/api/admin", verifyFirebaseToken, require("./routes/admin.routes"));
app.use("/api/mentor", verifyFirebaseToken, require("./routes/mentor.routes"));
app.use("/api/mock-results", verifyFirebaseToken, mockResultRoutes);
app.use("/api/notifications", verifyFirebaseToken, notificationRoutes);


app.get("/api/protected", verifyFirebaseToken, (req, res) => {
  res.json({
    message: "You are authenticated",
    firebaseUID: req.firebaseUID,
    email: req.userEmail,
  });
});


module.exports = app;
