const express = require("express");
const cors = require("cors");
const authMiddleware = require("./middleware/auth");
const profileRoutes = require("./routes/profile.routes");
const resumeRoutes = require("./routes/resume.routes.js");
const aiRoutes = require("./routes/ai.js");
const aiOrchestrator = require("./services/aiOrchestrator");


const app = express();

app.use(cors());
// To this:
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));



app.get("/", (req, res) => {
  res.send("Smart Student Predictor API running");
});

app.use("/api/profile", profileRoutes);
app.use("/api/predict", require("./routes/predict.routes"));
app.use("/api/bi", require("./routes/bi.routes"));
app.use("/api/resume", resumeRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/company", require("./routes/company.routes"));


app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    message: "You are authenticated",
    clerkUserId: req.clerkUserId,
  });
});


module.exports = app;
