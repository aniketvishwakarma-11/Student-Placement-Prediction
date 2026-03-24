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

// In backend routes or test file
router.get('/test/cloudflare', async (req, res) => {
    const { chatWithCloudflare } = require('./services/cloudflare');
    
    const reply = await chatWithCloudflare(
        "You are a resource generator.",
        [],
        `Return only JSON: {"resources":[{"category":"DSA","resources":[{"title":"LeetCode","link":"https://leetcode.com"}]}]}`
    );
    
    res.json({
        rawResponse: reply,
        isJson: reply.startsWith('{'),
        length: reply.length,
        first200chars: reply.substring(0, 200)
    });
});

module.exports =  router;