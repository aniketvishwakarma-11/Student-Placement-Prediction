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

// ─── Generate Learning Resources Orchestration ──────────────────────────────
exports.orchestrateGenerateResources = async (companyData) => {
    console.log("[AI Orchestrator] Starting resource generation for company:", companyData.companyName);

    // Try Gemini first
    try {
        console.log("[AI Orchestrator] Attempting Gemini for resource generation...");
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

        const prompt = `
You are an expert career counselor and educational resource curator specializing in company-specific preparation. Generate personalized, company-focused learning resources for a student preparing for a specific company.

Company: ${companyData.companyName}
Company Description: ${companyData.companyDescription || "N/A"}

Student Profile:
- CGPA: ${companyData.studentProfile?.cgpa || "N/A"}
- Stream: ${companyData.studentProfile?.stream || "N/A"}
- Skills: ${companyData.studentProfile?.skills?.join(", ") || "Not specified"}
- Internships: ${companyData.studentProfile?.internships || 0}

Eligibility Details:
${Object.entries(companyData.eligibilityDetails || {})
    .map(([key, value]) => `- ${key}: ${value ? "✓ Pass" : "✗ No"}`)
    .join("\n")}

IMPORTANT: Focus on company-specific resources that directly help the student prepare for ${companyData.companyName}. Include information about:
- The company's tech stack and products
- Their interview process and hiring criteria
- Company culture and values
- Real problems the company solves
- Similar companies/competitors to understand the industry

Generate a comprehensive list of learning resources organized by multiple categories. For each resource include the type (article, video, course, documentation, tool, blog, podcast, or other).

Return ONLY valid JSON, no markdown, no backticks, no explanations.

JSON format:
{
  "resources": [
    {
      "category": "Category Name",
      "resources": [
        {
          "type": "video/article/course/documentation/tool/blog/podcast",
          "title": "Resource Title",
          "description": "Brief description of what you'll learn",
          "platform": "YouTube/Coursera/Medium/Company Website/etc",
          "link": "https://link-to-resource.com",
          "duration": "2-3 hours", "3 weeks", or "ongoing"
        }
      ]
    }
  ]
}

REQUIRED CATEGORIES (minimum 5-6):
1. "Company Research & Culture" - Learn about ${companyData.companyName}'s mission, values, recent news, products, and company culture
2. "${companyData.companyName} Tech Stack" - Resources for technologies and frameworks the company uses
3. "Interview Preparation (${companyData.companyName})" - Company-specific interview tips, common question patterns, and past interview experiences
4. "Core Problem Solving Skills" - Coding challenges, data structures, algorithms relevant to the company
5. "Soft Skills & Communication" - Company collaboration style, meeting preparation, presentation skills
6. "Industry Trends" - Current technology trends, market analysis, industry insights relevant to ${companyData.companyName}'s domain

QUALITY GUIDELINES:
- Each category should have 2-3 high-quality, verified resources
- Prioritize official company resources (blogs, documentation, career pages) when available
- Include mix of free and premium content
- Make titles and descriptions specific to ${companyData.companyName} where possible
- Resources should help close any gaps in the student's current skills: ${companyData.studentProfile?.skills?.join(", ") || "general preparation"}
`;

        const geminiResult = await model.generateContent(prompt);
        let response = geminiResult.response.text();

        response = response.replace(/```json|```/g, "").trim();
        const first = response.indexOf("{");
        const last = response.lastIndexOf("}");
        if (first !== -1 && last !== -1) response = response.substring(first, last + 1);

        const result = JSON.parse(response);
        console.log("[AI Orchestrator] ✓ Gemini resource generation succeeded");
        return { resources: result.resources || [], model: "gemini" };
    } catch (geminiError) {
        console.warn("[AI Orchestrator] Gemini resource generation failed:", geminiError.message);

        // Fallback to Cloudflare
        try {
            console.log("[AI Orchestrator] Attempting Cloudflare resource generation fallback...");
            const reply = await chatWithCloudflare(
                "You are an expert career counselor.",
                [],
                `Generate learning resources for a student preparing for ${companyData.companyName} in JSON format with categories and resources array.`
            );
            const result = JSON.parse(reply);
            console.log("[AI Orchestrator] ✓ Cloudflare fallback succeeded");
            return { resources: result.resources || [], model: "cloudflare" };
        } catch (cloudflareError) {
            console.error("[AI Orchestrator] Both Gemini and Cloudflare failed:", cloudflareError.message);
            
            // Return default resources if both fail
            return {
                resources: [
                    {
                        category: "Technical Skills",
                        resources: [
                            {
                                type: "course",
                                title: "TypeScript Fundamentals",
                                description: "Master TypeScript for modern development",
                                platform: "Udemy",
                                link: "https://udemy.com",
                                duration: "4-5 hours",
                            },
                        ],
                    },
                ],
                model: "error",
            };
        }
    }
};
