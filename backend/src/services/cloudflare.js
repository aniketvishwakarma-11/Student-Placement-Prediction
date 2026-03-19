const axios = require("axios");

const CLOUDFLARE_API_BASE = "https://api.cloudflare.com/client/v4";
const CLOUDFLARE_MODEL = "@cf/mistral/mistral-7b-instruct-v0.1"; // Free model on Cloudflare

/**
 * Analyze student result with Cloudflare Workers AI
 * Returns standardized JSON format
 */
async function analyzeResultWithCloudflare(resultData) {
    try {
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

        const response = await axios.post(
            `${CLOUDFLARE_API_BASE}/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${CLOUDFLARE_MODEL}`,
            {
                prompt: prompt,
                max_tokens: 1000,
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
                    "Content-Type": "application/json",
                },
            }
        );

        if (!response.data.success) {
            throw new Error(response.data.errors?.[0]?.message || "Cloudflare request failed");
        }

        let responseText = response.data.result.response;

        // Parse JSON from response
        responseText = responseText.replace(/```json|```/g, "").trim();
        const firstBrace = responseText.indexOf("{");
        const lastBrace = responseText.lastIndexOf("}");

        if (firstBrace !== -1 && lastBrace !== -1) {
            responseText = responseText.substring(firstBrace, lastBrace + 1);
        }

        return JSON.parse(responseText);
    } catch (error) {
        console.error("Cloudflare analyzeResult error:", error.message);
        throw error;
    }
}

/**
 * Analyze resume with Cloudflare Workers AI
 * Returns standardized JSON format
 */
async function analyzeResumeWithCloudflare(resumeData) {
    try {
        const prompt = `
You are a senior technical recruiter and ATS expert.

Analyze the resume data below and return ONLY valid JSON — no markdown, no backticks, no explanation.

Rules:
- atsScore: calculate the ats score of provided resume data, based on how well it matches the ideal criteria for a strong placement chance. Be strict and realistic in scoring.
- overallFeedback: exactly 2 sentences. First sentence on the candidate's strongest suit. Second on the most critical gap.
- sectionScores: score each section out of 10
- strengths: pick the TOP 3 most impressive, specific strengths (not generic). Each must be 1 concise sentence.
- weaknesses: pick the TOP 3 most critical gaps or red flags. Each must be 1 concise sentence.
- suggestions: pick the TOP 4 highest-impact, actionable suggestions. Be specific — no generic advice like "improve formatting".
- keywordsFound: list up to 6 strong ATS keywords already present in the resume
- keywordsMissing: list up to 6 high-value ATS keywords missing that would significantly boost the score

Return this exact JSON shape:
{
  "atsScore": 0,
  "overallFeedback": "string",
  "sectionScores": {
    "skills": 0,
    "experience": 0,
    "projects": 0,
    "education": 0
  },
  "strengths": ["", "", ""],
  "weaknesses": ["", "", ""],
  "suggestions": ["", "", "", ""],
  "keywordsFound": ["", ""],
  "keywordsMissing": ["", ""]
}

Resume Data:
${JSON.stringify(resumeData)}
`;

        const response = await axios.post(
            `${CLOUDFLARE_API_BASE}/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${CLOUDFLARE_MODEL}`,
            {
                prompt: prompt,
                max_tokens: 1500,
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
                    "Content-Type": "application/json",
                },
            }
        );

        if (!response.data.success) {
            throw new Error(response.data.errors?.[0]?.message || "Cloudflare request failed");
        }

        let responseText = response.data.result.response;

        // Parse JSON from response
        responseText = responseText.replace(/```json|```/g, "").trim();
        const firstBrace = responseText.indexOf("{");
        const lastBrace = responseText.lastIndexOf("}");

        if (firstBrace !== -1 && lastBrace !== -1) {
            responseText = responseText.substring(firstBrace, lastBrace + 1);
        }

        return JSON.parse(responseText);
    } catch (error) {
        console.error("Cloudflare analyzeResume error:", error.message);
        throw error;
    }
}

/**
 * Chat with Cloudflare Workers AI for conversational context
 */
async function chatWithCloudflare(systemContext, history, message) {
    try {
        // Build conversation context
        let fullPrompt = systemContext + "\n\n";

        // Add history
        history.forEach((msg) => {
            fullPrompt += `${msg.role === "assistant" ? "Assistant" : "User"}: ${msg.content}\n`;
        });

        // Add current message
        fullPrompt += `User: ${message}\nAssistant: `;

        const response = await axios.post(
            `${CLOUDFLARE_API_BASE}/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${CLOUDFLARE_MODEL}`,
            {
                prompt: fullPrompt,
                max_tokens: 500,
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
                    "Content-Type": "application/json",
                },
            }
        );

        if (!response.data.success) {
            throw new Error(response.data.errors?.[0]?.message || "Cloudflare request failed");
        }

        return response.data.result.response;
    } catch (error) {
        console.error("Cloudflare chat error:", error.message);
        throw error;
    }
}

module.exports = {
    analyzeResultWithCloudflare,
    analyzeResumeWithCloudflare,
    chatWithCloudflare,
};
