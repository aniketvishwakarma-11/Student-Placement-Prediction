const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function analyzeResumeWithAI(resumeData) {
    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash-lite",
        });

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

        const result = await model.generateContent(prompt);
        let response = await result.response.text();

        response = response.replace(/```json|```/g, "").trim();

        const firstBrace = response.indexOf("{");
        const lastBrace = response.lastIndexOf("}");

        if (firstBrace !== -1 && lastBrace !== -1) {
            response = response.substring(firstBrace, lastBrace + 1);
        }

        return JSON.parse(response);

    } catch (error) {
        console.error("Gemini Error:", error);
        return {
            atsScore: 0,
            overallFeedback: "AI analysis failed. Please try again.",
            sectionScores: { skills: 0, experience: 0, projects: 0, education: 0 },
            strengths: [],
            weaknesses: [],
            suggestions: ["AI is overwhelmed right now. Try again in a minute."],
            keywordsFound: [],
            keywordsMissing: [],
        };
    }
}

module.exports = { analyzeResumeWithAI };