const express = require("express");
const { generateAIAnalysis } = require("../services/gemini");


const router = express.Router();

router.post("/analysis", async (req, res) => {
  try {
    const studentData = req.body;

    const aiResponse = await generateAIAnalysis(studentData);

    res.json({ analysis: aiResponse });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI failed" });
  }
});

module.exports =  router;