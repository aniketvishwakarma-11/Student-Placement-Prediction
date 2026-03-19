const { analyzeResultWithCloudflare, analyzeResumeWithCloudflare, chatWithCloudflare } = require("./cloudflare");
const { analyzeResumeWithAI: analyzeResumeWithGemini } = require("./gemini");
const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * AI Orchestrator - Handles fallback from Gemini to Cloudflare
 * Primary: Google Gemini (free tier: 15 RPM)
 * Fallback: Cloudflare Workers AI (free tier: 10k requests/day)
 * Logs which model was used and any failures
 */

// ─── Result Analysis Orchestration ───────────────────────────────────────────
exports.orchestrateAnalyzeResult = async (resultData) => {
    console.log("[AI Orchestrator] Starting result analysis...");

    // Try Gemini first
    try {
        console.log("[AI Orchestrator] Attempting Gemini...");
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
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

        const geminiResult = await model.generateContent(prompt);
        let response = geminiResult.response.text();

        response = response.replace(/```json|```/g, "").trim();
        const first = response.indexOf("{");
        const last = response.lastIndexOf("}");
        if (first !== -1 && last !== -1) response = response.substring(first, last + 1);

        const result = JSON.parse(response);
        console.log("[AI Orchestrator] ✓ Gemini succeeded");
        return { result, model: "gemini" };
    } catch (geminiError) {
        console.warn("[AI Orchestrator] Gemini failed:", geminiError.message);

        // Fallback to Cloudflare
        try {
            console.log("[AI Orchestrator] Attempting Cloudflare fallback...");
            const result = await analyzeResultWithCloudflare(resultData);
            console.log("[AI Orchestrator] ✓ Cloudflare fallback succeeded");
            return { result, model: "cloudflare" };
        } catch (cloudflareError) {
            console.error("[AI Orchestrator] Both Gemini and Cloudflare failed:", cloudflareError.message);
            throw new Error("All AI models failed. Please try again later.");
        }
    }
};

// ─── Resume Analysis Orchestration ──────────────────────────────────────────
exports.orchestrateAnalyzeResume = async (resumeData) => {
    console.log("[AI Orchestrator] Starting resume analysis...");

    // Try Gemini first
    try {
        console.log("[AI Orchestrator] Attempting Gemini...");
        const result = await analyzeResumeWithGemini(resumeData);
        console.log("[AI Orchestrator] ✓ Gemini succeeded");
        return { result, model: "gemini" };
    } catch (geminiError) {
        console.warn("[AI Orchestrator] Gemini failed:", geminiError.message);

        // Fallback to Cloudflare
        try {
            console.log("[AI Orchestrator] Attempting Cloudflare fallback...");
            const result = await analyzeResumeWithCloudflare(resumeData);
            console.log("[AI Orchestrator] ✓ Cloudflare fallback succeeded");
            return { result, model: "cloudflare" };
        } catch (cloudflareError) {
            console.error("[AI Orchestrator] Both Gemini and Cloudflare failed:", cloudflareError.message);
            // Return graceful error response for resume
            return {
                result: {
                    atsScore: 0,
                    overallFeedback: "AI analysis failed. Please try again.",
                    sectionScores: { skills: 0, experience: 0, projects: 0, education: 0 },
                    strengths: [],
                    weaknesses: [],
                    suggestions: ["AI is overwhelmed right now. Try again in a minute."],
                    keywordsFound: [],
                    keywordsMissing: [],
                },
                model: "error",
            };
        }
    }
};

// ─── Chat Orchestration ─────────────────────────────────────────────────────
exports.orchestrateChat = async (resultData, history, message) => {
    console.log("[AI Orchestrator] Starting chat...");

    const systemContext = `
You are a placement counselor assistant. You have access to this student's placement prediction result:
${JSON.stringify(resultData)}

STRICT RULES:
- Only answer questions related to this student's placement result, career preparation, skills, internships, interview prep, or job placement topics.
- If asked anything unrelated (personal topics, general knowledge, coding help unrelated to placements, etc.), politely decline and redirect to placement topics.
- Be encouraging but honest. Give specific advice based on their actual scores.
- Keep responses concise — max 3-4 sentences unless they ask for a detailed plan.
`;

    // Try Gemini first
    try {
        console.log("[AI Orchestrator] Attempting Gemini chat...");
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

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

        const gResult = await chat.sendMessage(message);
        const reply = gResult.response.text();
        console.log("[AI Orchestrator] ✓ Gemini chat succeeded");
        return { reply, model: "gemini" };
    } catch (geminiError) {
        console.warn("[AI Orchestrator] Gemini chat failed:", geminiError.message);

        // Fallback to Cloudflare
        try {
            console.log("[AI Orchestrator] Attempting Cloudflare chat fallback...");
            const reply = await chatWithCloudflare(systemContext, history, message);
            console.log("[AI Orchestrator] ✓ Cloudflare chat fallback succeeded");
            return { reply, model: "cloudflare" };
        } catch (cloudflareError) {
            console.error("[AI Orchestrator] Both Gemini and Cloudflare chat failed:", cloudflareError.message);
            throw new Error("AI is overwhelmed right now. Try again in a minute.");
        }
    }
};
