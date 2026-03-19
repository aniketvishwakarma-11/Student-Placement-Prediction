// controllers/predict_ai.controller.js

const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ─── AI Analysis (replaces "Why This Prediction") ────────────────────────────
exports.analyzeResultWithAI = async (req, res) => {
    try {
        const resultData = req.body;

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

        const prompt = `
You are a placement counselor analyzing a student's placement prediction result.
Return ONLY valid JSON, no markdown, no backticks.
Rules:
- verdict: 1 sentence — direct honest assessment of their placement chances
- keyFactors: exactly 3 bullet points explaining WHY this score was predicted (be specific to the numbers)
- biggestRisk: 1 sentence — the single most critical thing holding them back
- quickWins: exactly 3 short, specific, actionable things they can do in the next 30 days
- timelineEstimate: realistic estimate like "3-4 months of focused prep" to be placement-ready
Important Rule — Zero Score Handling:
- If aptitude score, machine test score, and mock interview score are ALL zero, treat this as the student not having attempted these assessments yet (not as poor performance).
- In this case: base your entire analysis on academic data only (CGPA, backlogs, skills, etc.)
- Add a natural, encouraging note inside the verdict acknowledging that aptitude, machine test, and mock interview data is missing, and strongly recommend the student attempt these to get a more accurate prediction.
- Do NOT penalize the predicted score for missing assessments — only assess what is available.
JSON shape:
{
  "verdict": "",
  "keyFactors": ["", "", ""],
  "biggestRisk": "",
  "quickWins": ["", "", ""],
  "timelineEstimate": ""
}
Student Result Data:
${JSON.stringify(resultData)}
`;

        const result = await model.generateContent(prompt);
        let response = result.response.text();

        response = response.replace(/\`\`\`json|\`\`\`/g, "").trim();
        const first = response.indexOf("{");
        const last = response.lastIndexOf("}");
        if (first !== -1 && last !== -1) response = response.substring(first, last + 1);

        res.json(JSON.parse(response));
    } catch (error) {
        console.error("analyzeResultWithAI error FULL:", error);
        res.status(500).json({
            error: "AI is overwhelmed right now. Try again in a minute.",
        });
    }
};

// ─── Contextual Chat ──────────────────────────────────────────────────────────
exports.chatWithAI = async (req, res) => {
    try {
        const { resultData, history, message } = req.body;

        if (!message) return res.status(400).json({ error: "Message required" });

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

        // Build conversation for Gemini
        const systemContext = `
You are a placement counselor assistant. You have access to this student's placement prediction result:
${JSON.stringify(resultData)}

STRICT RULES:
- Only answer questions related to this student's placement result, career preparation, skills, internships, interview prep, or job placement topics.
- If asked anything unrelated (personal topics, general knowledge, coding help unrelated to placements, etc.), politely decline and redirect to placement topics.
- Be encouraging but honest. Give specific advice based on their actual scores.
- Keep responses concise — max 3-4 sentences unless they ask for a detailed plan.
`;

        // Convert history to Gemini format
        const geminiHistory = history.map((msg) => ({
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.content }],
        }));

        const chat = model.startChat({
            history: [
                { role: "user", parts: [{ text: systemContext }] },
                { role: "model", parts: [{ text: "Understood. I'm ready to help this student with their placement preparation based on their result data." }] },
                ...geminiHistory,
            ],
        });

        const result = await chat.sendMessage(message);
        const reply = result.response.text();

        res.json({ reply });

    } catch (error) {
        console.error("chatWithAI error:", error.message);
        res.status(500).json({ error: "AI is overwhelmed right now. Try again in a minute." });
    }
};