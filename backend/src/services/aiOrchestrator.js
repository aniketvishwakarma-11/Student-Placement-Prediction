const { analyzeResultWithCloudflare, analyzeResumeWithCloudflare, chatWithCloudflare } = require("./cloudflare");
const { analyzeResumeWithAI: analyzeResumeWithGemini } = require("./gemini");
const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * AI Orchestrator - Handles fallback from Gemini to Cloudflare
 * Primary: Google Gemini (free tier: 15 RPM, 20 req/day for free tier models)
 * Fallback: Cloudflare Workers AI (free tier: 10k requests/day)
 * Features: Rate limit detection, exponential backoff, request throttling, caching
 * Logs which model was used and any failures
 */

// ─── RATE LIMIT & THROTTLING CONFIG ──────────────────────────────────────────
const RATE_LIMIT_CONFIG = {
    geminiRequestCount: 0,
    geminiResetTime: null,
    geminiQuotaLimit: 20, // Free tier daily limit for gemini-2.5-flash-lite
    lastRequestTime: 0,
    minRequestInterval: 500, // Min milliseconds between requests (throttle)
};

const RESOURCE_CACHE = new Map(); // Cache resources for 1 hour per company
const CACHE_TTL = 60 * 60 * 1000; // 1 hour in milliseconds

/**
 * Check if rate limited and if so, return retry-after time
 */
const isRateLimited = () => {
    if (RATE_LIMIT_CONFIG.geminiResetTime && Date.now() < RATE_LIMIT_CONFIG.geminiResetTime) {
        const waitMs = RATE_LIMIT_CONFIG.geminiResetTime - Date.now();
        return { isLimited: true, waitMs, resetTime: new Date(RATE_LIMIT_CONFIG.geminiResetTime) };
    }
    return { isLimited: false, waitMs: 0 };
};

/**
 * Handle Gemini rate limit error - extracts retry-after time
 */
const handleGeminiRateLimit = (error) => {
    const errorStr = error.message || error.toString();
    const retryMatch = errorStr.match(/Please retry in ([\d.]+)s/);
    
    if (retryMatch) {
        const retrySeconds = parseFloat(retryMatch[1]);
        const resetTime = Date.now() + (retrySeconds * 1000);
        RATE_LIMIT_CONFIG.geminiResetTime = resetTime;
        RATE_LIMIT_CONFIG.geminiRequestCount = RATE_LIMIT_CONFIG.geminiQuotaLimit; // Mark quota as full
        
        console.warn(`[Rate Limiter] Gemini API rate limited. Retry after ${retrySeconds.toFixed(2)}s (earliest: ${new Date(resetTime).toISOString()})`);
        return { success: true, retryAfterSeconds: retrySeconds, resetTime };
    }
    
    // If error mentions quota exceeded
    if (errorStr.includes("quota") || errorStr.includes("429")) {
        const resetTime = Date.now() + 60000; // Default 60 second back-off
        RATE_LIMIT_CONFIG.geminiResetTime = resetTime;
        RATE_LIMIT_CONFIG.geminiRequestCount = RATE_LIMIT_CONFIG.geminiQuotaLimit;
        
        console.warn(`[Rate Limiter] Gemini API quota exceeded. Default back-off 60s (earliest: ${new Date(resetTime).toISOString()})`);
        return { success: true, retryAfterSeconds: 60, resetTime };
    }
    
    return { success: false };
};

/**
 * Throttle requests to avoid hitting rate limits
 */
const throttleRequest = async (minIntervalMs = RATE_LIMIT_CONFIG.minRequestInterval) => {
    const now = Date.now();
    const timeSinceLastRequest = now - RATE_LIMIT_CONFIG.lastRequestTime;
    
    if (timeSinceLastRequest < minIntervalMs) {
        const waitMs = minIntervalMs - timeSinceLastRequest;
        console.log(`[Throttle] Waiting ${waitMs}ms before next request...`);
        await new Promise(resolve => setTimeout(resolve, waitMs));
    }
    
    RATE_LIMIT_CONFIG.lastRequestTime = Date.now();
};

/**
 * Get cached resources for a company
 */
const getCachedResources = (cacheKey) => {
    const cached = RESOURCE_CACHE.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        console.log(`[Cache] Found cached resources for ${cacheKey}, expires in ${Math.ceil((CACHE_TTL - (Date.now() - cached.timestamp)) / 1000)}s`);
        return cached.data;
    }
    RESOURCE_CACHE.delete(cacheKey);
    return null;
};

/**
 * Set cached resources for a company
 */
const setCachedResources = (cacheKey, resources) => {
    RESOURCE_CACHE.set(cacheKey, {
        data: resources,
        timestamp: Date.now()
    });
    console.log(`[Cache] Cached resources for ${cacheKey}`);
};

/**
 * Get current rate limit status (useful for monitoring/admin)
 */
exports.getRateLimitStatus = () => {
    const status = isRateLimited();
    return {
        isRateLimited: status.isLimited,
        geminiRequestCount: RATE_LIMIT_CONFIG.geminiRequestCount,
        geminiQuotaLimit: RATE_LIMIT_CONFIG.geminiQuotaLimit,
        requestsRemaining: Math.max(0, RATE_LIMIT_CONFIG.geminiQuotaLimit - RATE_LIMIT_CONFIG.geminiRequestCount),
        geminiResetTime: RATE_LIMIT_CONFIG.geminiResetTime ? new Date(RATE_LIMIT_CONFIG.geminiResetTime).toISOString() : null,
        waitMs: status.waitMs,
        cacheSize: RESOURCE_CACHE.size,
    };
};

/**
 * Reset rate limit state (for testing/admin purposes)
 */
exports.resetRateLimitState = () => {
    console.log("[Admin] Resetting rate limit state...");
    RATE_LIMIT_CONFIG.geminiRequestCount = 0;
    RATE_LIMIT_CONFIG.geminiResetTime = null;
    RATE_LIMIT_CONFIG.lastRequestTime = 0;
    return exports.getRateLimitStatus();
};

/**
 * Clear resource cache (for testing/admin purposes)
 */
exports.clearResourceCache = () => {
    console.log(`[Admin] Clearing resource cache (${RESOURCE_CACHE.size} entries)...`);
    RESOURCE_CACHE.clear();
    return { cacheCleared: true, entriesCleared: RESOURCE_CACHE.size };
};

// ─── URL VALIDATION UTILITY ──────────────────────────────────────────────────
/**
 * List of blacklisted domains known to have redirect/404 issues
 */
const BLACKLISTED_DOMAINS = [
    'bit.ly', 'tinyurl.com', 'short.com', // URL shorteners
    'example.com', 'example.org', // Example domains
    'placeholder.com', 'test.com', // Placeholder domains
];

/**
 * Whitelist of trusted platforms with documented paths
 */
const TRUSTED_PLATFORMS = [
    'leetcode.com',
    'hackerrank.com',
    'geeksforgeeks.org',
    'interviewbit.com',
    'codesignal.com',
    'coursera.org',
    'udemy.com',
    'developer.mozilla.org',
    'github.com',
    'medium.com',
    'dev.to',
    'youtube.com',
    'linkedin.com',
    'techcrunch.com',
    'indiabix.com',
    'codewars.com',
    'pluralsight.com',
    'tutorialspoint.com',
    'baeldung.com',
    'educative.io',
    'css-tricks.com',
    'hashnode.com',
    'freecodecamp.org',
    'stackoverflow.com',
];

/**
 * Validates and fixes resource links
 * Ensures all links are valid HTTP/HTTPS URLs and not from blacklisted domains
 */
const validateAndFixLink = (link) => {
    if (!link || typeof link !== 'string') return null;
    
    link = link.trim();
    
    // Check if it's already a valid URL
    try {
        const url = new URL(link);
        const hostname = url.hostname.toLowerCase();
        
        // Check against blacklisted domains
        if (BLACKLISTED_DOMAINS.some(domain => hostname.includes(domain))) {
            console.warn(`[Link Validation] Blacklisted domain detected: ${link}`);
            return null;
        }
        
        // Check if from trusted platform OR has proper structure
        const isTrusted = TRUSTED_PLATFORMS.some(platform => hostname.includes(platform));
        
        // Reject YouTube search results and generic search pages
        if (url.pathname === '/results' || url.search.includes('search_query') || url.search.includes('q=')) {
            console.warn(`[Link Validation] Generic search result rejected: ${link}`);
            return null;
        }
        
        // Reject redirect URLs and dynamic parameters that might be broken
        if (link.includes('redirect') || (link.includes('ref=') && !isTrusted) || link.includes('utm_source=')) {
            console.warn(`[Link Validation] Redirect/tracking URL rejected: ${link}`);
            return null;
        }
        
        // Accept if from trusted platform
        if (isTrusted) {
            return link;
        }
        
        // For non-trusted domains, be more strict but allow some patterns
        // Accept if it's a major company domain or looks legitimate
        if (hostname.includes('instagram.com') || hostname.includes('twitter.com') || 
            hostname.includes('reddit.com') || hostname.includes('wikipedia.org')) {
            return link;
        }
        
        return link;
    } catch (e) {
        // Not a valid URL
    }
    
    // If it doesn't start with http:// or https://, try to fix it
    if (!link.startsWith('http://') && !link.startsWith('https://')) {
        // If it looks like a domain, add https://
        if (link.includes('.') && !link.includes(' ')) {
            return `https://${link}`;
        }
        // Otherwise it's invalid
        return null;
    }
    
    return link;
};

/**
 * Validates and sanitizes resources from AI response
 */
const sanitizeResources = (resources) => {
    if (!Array.isArray(resources)) return [];
    
    return resources.map(category => ({
        category: category.category || 'Resources',
        resources: (Array.isArray(category.resources) ? category.resources : [])
            .filter(resource => resource && resource.title && resource.link)
            .map(resource => ({
                type: resource.type || 'other',
                title: resource.title || '',
                description: resource.description || '',
                platform: resource.platform || '',
                link: validateAndFixLink(resource.link),
                duration: resource.duration || '',
            }))
            .filter(resource => resource.link) // Only keep resources with valid links
    }))
    .filter(category => category.resources.length > 0); // Only keep categories with resources
};

// ─── Result Analysis Orchestration ───────────────────────────────────────────
exports.orchestrateAnalyzeResult = async (resultData) => {
    console.log("[AI Orchestrator] Starting result analysis...");

    // ✓ Check if rate limited
    const rateLimitStatus = isRateLimited();
    if (rateLimitStatus.isLimited) {
        console.warn(`[AI Orchestrator] ⚠️ Rate limited. Skipping Gemini. Using Cloudflare. Retry after ${rateLimitStatus.waitMs}ms`);
        try {
            const result = await analyzeResultWithCloudflare(resultData);
            console.log("[AI Orchestrator] ✓ Cloudflare fallback succeeded");
            return { result, model: "cloudflare" };
        } catch (cloudflareError) {
            console.error("[AI Orchestrator] Both Gemini and Cloudflare failed:", cloudflareError.message);
            throw new Error("All AI models failed. Please try again later.");
        }
    }

    // Try Gemini first
    try {
        await throttleRequest();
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
        RATE_LIMIT_CONFIG.geminiRequestCount++;
        return { result, model: "gemini" };
    } catch (geminiError) {
        const errorMsg = geminiError.message || geminiError.toString();
        
        if (errorMsg.includes("429") || errorMsg.includes("quota")) {
            handleGeminiRateLimit(geminiError);
        }
        console.warn("[AI Orchestrator] Gemini failed:", errorMsg);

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

    // ✓ Check if rate limited
    const rateLimitStatus = isRateLimited();
    if (rateLimitStatus.isLimited) {
        console.warn(`[AI Orchestrator] ⚠️ Rate limited. Skipping Gemini. Using Cloudflare. Retry after ${rateLimitStatus.waitMs}ms`);
        try {
            const result = await analyzeResumeWithCloudflare(resumeData);
            console.log("[AI Orchestrator] ✓ Cloudflare fallback succeeded");
            return { result, model: "cloudflare" };
        } catch (cloudflareError) {
            console.error("[AI Orchestrator] Both Gemini and Cloudflare failed:", cloudflareError.message);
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

    // Try Gemini first
    try {
        await throttleRequest();
        console.log("[AI Orchestrator] Attempting Gemini...");
        const result = await analyzeResumeWithGemini(resumeData);
        console.log("[AI Orchestrator] ✓ Gemini succeeded");
        RATE_LIMIT_CONFIG.geminiRequestCount++;
        return { result, model: "gemini" };
    } catch (geminiError) {
        const errorMsg = geminiError.message || geminiError.toString();
        
        if (errorMsg.includes("429") || errorMsg.includes("quota")) {
            handleGeminiRateLimit(geminiError);
        }
        console.warn("[AI Orchestrator] Gemini failed:", errorMsg);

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

    // ✓ Check if rate limited
    const rateLimitStatus = isRateLimited();
    if (rateLimitStatus.isLimited) {
        console.warn(`[AI Orchestrator] ⚠️ Rate limited. Skipping Gemini. Using Cloudflare. Retry after ${rateLimitStatus.waitMs}ms`);
        try {
            const reply = await chatWithCloudflare(systemContext, history, message);
            console.log("[AI Orchestrator] ✓ Cloudflare chat fallback succeeded");
            return { reply, model: "cloudflare" };
        } catch (cloudflareError) {
            console.error("[AI Orchestrator] Both Gemini and Cloudflare chat failed:", cloudflareError.message);
            throw new Error("AI is overwhelmed right now. Try again in a minute.");
        }
    }

    // Try Gemini first
    try {
        await throttleRequest();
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
        RATE_LIMIT_CONFIG.geminiRequestCount++;
        return { reply, model: "gemini" };
    } catch (geminiError) {
        const errorMsg = geminiError.message || geminiError.toString();
        
        if (errorMsg.includes("429") || errorMsg.includes("quota")) {
            handleGeminiRateLimit(geminiError);
        }
        console.warn("[AI Orchestrator] Gemini chat failed:", errorMsg);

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

// ─── Generic Fallback Resources ──────────────────────────────────────────────
/**
 * Returns streamlined resources: Company info (3), Company tech (3), General (6 categories)
 */
const getGenericFallbackResources = (modelTag = "fallback") => {
    return {
        resources: [
            {
                category: "Company Information & Tech Stack",
                resources: [
                    {
                        type: "documentation",
                        title: "Official Company Website",
                        description: "Company overview, mission, and technology stack",
                        platform: "Company",
                        link: "https://www.example-company.com/",
                        duration: "1-2 hours",
                    },
                    {
                        type: "blog",
                        title: "Company Engineering Blog",
                        description: "Technical articles and architecture insights from the company",
                        platform: "Medium/Dev",
                        link: "https://medium.com/tag/engineering",
                        duration: "2-3 hours",
                    },
                    {
                        type: "documentation",
                        title: "Company GitHub & Open Source",
                        description: "Real production code and open source projects by the company",
                        platform: "GitHub",
                        link: "https://github.com/",
                        duration: "ongoing",
                    },
                ],
            },
            {
                category: "Company Tech Stack - Technologies to Master",
                resources: [
                    {
                        type: "documentation",
                        title: "Company's Primary Framework Documentation",
                        description: "Official documentation for main framework/language used",
                        platform: "Official Docs",
                        link: "https://react.dev/",
                        duration: "4-6 weeks",
                    },
                    {
                        type: "course",
                        title: "Company Tech Stack Deep Dive Course",
                        description: "In-depth learning path for company's specific technologies",
                        platform: "Udemy/Coursera",
                        link: "https://www.udemy.com/",
                        duration: "6-8 weeks",
                    },
                    {
                        type: "article",
                        title: "Real-world Examples Using Company Tech",
                        description: "Production patterns and best practices in company's tech stack",
                        platform: "GitHub/Medium",
                        link: "https://github.com/trending",
                        duration: "3-4 weeks",
                    },
                ],
            },
            {
                category: "Data Structures & Algorithms - Interview Focus",
                resources: [
                    {
                        type: "tool",
                        title: "LeetCode - DSA Problems",
                        description: "Coding interview problems covering key algorithms",
                        platform: "LeetCode",
                        link: "https://leetcode.com/",
                        duration: "8-10 weeks",
                    },
                    {
                        type: "tool",
                        title: "CodeForces - Competitive Programming",
                        description: "Advanced algorithm practice and contests",
                        platform: "CodeForces",
                        link: "https://codeforces.com/",
                        duration: "6-8 weeks",
                    },
                ],
            },
            {
                category: "System Design & Architecture",
                resources: [
                    {
                        type: "article",
                        title: "System Design Primer",
                        description: "Scalable system design patterns and case studies",
                        platform: "GitHub",
                        link: "https://github.com/donnemartin/system-design-primer",
                        duration: "6-8 weeks",
                    },
                    {
                        type: "article",
                        title: "ByteByteGo - System Design",
                        description: "Distributed systems and design principles",
                        platform: "Medium",
                        link: "https://medium.com/tag/system-design",
                        duration: "4-6 weeks",
                    },
                ],
            },
            {
                category: "Web Development - Modern Frameworks",
                resources: [
                    {
                        type: "documentation",
                        title: "React/Vue/Angular Official Docs",
                        description: "Modern frontend framework with production patterns",
                        platform: "Official",
                        link: "https://react.dev/",
                        duration: "6-8 weeks",
                    },
                    {
                        type: "course",
                        title: "Full-Stack Web Development",
                        description: "Complete backend and frontend integration",
                        platform: "Udemy",
                        link: "https://www.udemy.com/",
                        duration: "8-10 weeks",
                    },
                ],
            },
            {
                category: "Machine Learning & AI Fundamentals",
                resources: [
                    {
                        type: "course",
                        title: "ML Fundamentals Course",
                        description: "Core ML concepts, supervised and unsupervised learning",
                        platform: "Coursera",
                        link: "https://www.coursera.org/",
                        duration: "6-8 weeks",
                    },
                    {
                        type: "platform",
                        title: "Kaggle - ML Competitions",
                        description: "Hands-on ML practice with real datasets and competitions",
                        platform: "Kaggle",
                        link: "https://www.kaggle.com/learn",
                        duration: "ongoing",
                    },
                ],
            },
            {
                category: "Deep Learning & Neural Networks",
                resources: [
                    {
                        type: "course",
                        title: "Deep Learning Specialization",
                        description: "Neural networks, CNNs, RNNs, Transformers",
                        platform: "Coursera",
                        link: "https://www.coursera.org/",
                        duration: "10-12 weeks",
                    },
                    {
                        type: "documentation",
                        title: "TensorFlow & PyTorch Framework Guides",
                        description: "Production-level deep learning framework tutorials",
                        platform: "TensorFlow/PyTorch",
                        link: "https://www.tensorflow.org/tutorials",
                        duration: "6-8 weeks",
                    },
                ],
            },
            {
                category: "Interview Preparation & Resources",
                resources: [
                    {
                        type: "tool",
                        title: "InterviewBit - Interview Prep",
                        description: "Company-specific interview questions and experiences",
                        platform: "InterviewBit",
                        link: "https://www.interviewbit.com/",
                        duration: "4-6 weeks",
                    },
                    {
                        type: "article",
                        title: "GeeksforGeeks - Interview Corner",
                        description: "Real interview experiences and preparation strategies",
                        platform: "GeeksforGeeks",
                        link: "https://www.geeksforgeeks.org/interview-corner/",
                        duration: "2-3 weeks",
                    },
                ],
            },
            {
                category: "Aptitude & Logical Reasoning",
                resources: [
                    {
                        type: "tool",
                        title: "InterviewBit - Aptitude & Reasoning",
                        description: "Comprehensive aptitude problems with solutions",
                        platform: "InterviewBit",
                        link: "https://www.interviewbit.com/",
                        duration: "3-4 weeks",
                    },
                    {
                        type: "article",
                        title: "GeeksforGeeks - Aptitude Questions",
                        description: "Logical reasoning and aptitude problem collection",
                        platform: "GeeksforGeeks",
                        link: "https://www.geeksforgeeks.org/aptitude-questions-and-answers/",
                        duration: "3-4 weeks",
                    },
                ],
            },
        ],
        model: modelTag,
    };
};

// ─── Generate Learning Resources Orchestration ──────────────────────────────
exports.orchestrateGenerateResources = async (companyData) => {
    const companyName = companyData.companyName || "Unknown";
    const cacheKey = `resources_${companyName.toLowerCase().replace(/\s+/g, "_")}`;
    
    console.log(`[AI Orchestrator] Starting resource generation for company: ${companyName}`);

    // ✓ Check cache first
    const cachedResources = getCachedResources(cacheKey);
    if (cachedResources) {
        return { resources: cachedResources, model: "cache" };
    }

    // ✓ Check if rate limited
    const rateLimitStatus = isRateLimited();
    if (rateLimitStatus.isLimited) {
        console.warn(`[AI Orchestrator] ⚠️ Rate limited. Cannot use Gemini. Using verified resource library instead. Retry after ${rateLimitStatus.waitMs}ms`);
        // Skip to verified resources (no API call)
        const verifiedResources = require("./cloudflare").generateVerifiedResources(companyName);
        setCachedResources(cacheKey, verifiedResources.resources);
        return { resources: verifiedResources.resources, model: "verified-library" };
    }

    // Try Gemini first (with throttling)
    try {
        await throttleRequest();
        console.log("[AI Orchestrator] Attempting Gemini for resource generation...");
        
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

        const prompt = `
You are an expert B.Tech career counselor creating a STREAMLINED, high-quality learning resource guide for a student preparing for ${companyName}.

Company: ${companyName}
Company Description: ${companyData.companyDescription || "N/A"}
Student Skills: ${companyData.studentProfile?.skills?.join(", ") || "Not specified"}

═══════════════════════════════════════════════════════════════════════════════
⭐ INTELLIGENT RESOURCE SELECTION - QUALITY OVER QUANTITY:
═══════════════════════════════════════════════════════════════════════════════

CRITICAL INSTRUCTION: Select ONLY the BEST resources for each category.
- Do NOT include all available resources
- Prioritize: Verified, High-Quality, Most-Effective resources
- Remove duplicates and overlapping platforms
- Only include resources with proven value and real user success
- 2-3 best resources per category is OPTIMAL, not mandatory

═══════════════════════════════════════════════════════════════════════════════
🎯 STREAMLINED RESOURCE FORMAT - TOTAL 9 CATEGORIES:
═══════════════════════════════════════════════════════════════════════════════

TIER 1 - COMPANY FOCUS (2 CATEGORIES, 3 LINKS EACH):

1. "Company Information & Tech Stack" (EXACTLY 3 best resources):
   - Official company website/overview
   - Company engineering blog or tech articles
   - Company GitHub repositories or open source projects
   
2. "Company Tech Stack - Technologies to Master" (EXACTLY 3 best resources):
   - Primary framework/language official documentation
   - Company-specific tech deep-dive course or tutorial
   - Real-world examples using company's technologies

TIER 2 - CORE TECHNICAL SKILLS (5 CATEGORIES, 2-3 BEST LINKS EACH):

3. "Data Structures & Algorithms - Interview Focus" (BEST 2-3):
   - Most effective coding platform
   - Competitive programming for mastery
   
4. "System Design & Architecture" (BEST 2-3):
   - System design fundamentals
   - Real-world architecture patterns
   
5. "Web Development - Modern Frameworks" (BEST 2-3):
   - Primary framework documentation
   - Full-stack integration guide
   
6. "Machine Learning & AI Fundamentals" (BEST 2-3):
   - ML fundamentals course
   - Practical ML competitions/projects
   
7. "Deep Learning & Neural Networks" (BEST 2-3):
   - Deep learning comprehensive course
   - Framework implementation guide

TIER 3 - INTERVIEW & APTITUDE (2 CATEGORIES, 2 BEST LINKS EACH):

8. "Aptitude & Logical Reasoning" (BEST 2 resources):
   - Top-rated aptitude practice platform
   - Reasoning problem collection
   
9. "Interview Preparation & Technical Interviews" (BEST 2 resources):
   - Best interview prep platform
   - Real interview experiences/discussions

═══════════════════════════════════════════════════════════════════════════════

CRITICAL CONSTRAINTS:
✓ TOTAL CATEGORIES: EXACTLY 9
✓ Company Info: EXACTLY 3 resources
✓ Company Tech: EXACTLY 3 resources
✓ Technical categories (3-7): 2-3 best resources each (NOT 4+)
✓ Aptitude: MAXIMUM 2 best resources
✓ Interview: MAXIMUM 2 best resources
✓ QUALITY > QUANTITY - be selective and intelligent
✓ Only include resources with proven effectiveness
✓ Each resource MUST have real, verified URLs
✓ Return ONLY valid JSON

═══════════════════════════════════════════════════════════════════════════════

Return ONLY valid JSON (STREAMLINED FORMAT):

{
  "resources": [
    {
      "category": "Category Name",
      "resources": [
        {
          "type": "article|video|course|documentation|tool|blog",
          "title": "Resource Title",
          "description": "Why this is THE BEST resource for this topic",
          "platform": "Platform Name",
          "link": "https://verified-url.com",
          "duration": "4-6 weeks"
        }
      ]
    }
  ]
}

✅ INTELLIGENT SELECTION CHECKLIST:
- [ ] Each resource is THE MOST EFFECTIVE for its purpose
- [ ] No redundant or overlapping resources
- [ ] Total categories = 9 (company + technical + interview)
- [ ] Only best 2-3 resources per technical category
- [ ] Aptitude and Interview = best 2 each
- [ ] All links are verified and working
- [ ] B.Tech level content only
- [ ] Mix of free (70%) and premium (30%)
- [ ] Focus on quality, not quantity

⭐ PLATFORM SELECTION STRATEGY:
For each category, identify THE BEST platform/resource:
- DSA: LeetCode (most effective for interviews)
- CodeForces: Best competitive programming
- System Design: System Design Primer (most comprehensive)
- Web Dev: Official framework docs + 1 course
- ML: Coursera Andrew Ng OR Kaggle (most practical)
- Interview: InterviewBit OR LeetCode Discuss (real experiences)
- Aptitude: InterviewBit OR GeeksforGeeks (best coverage)
- Deep Learning: Fast.ai OR TensorFlow Official (most practical)`;


        const geminiResult = await model.generateContent(prompt);
        let response = geminiResult.response.text();

        response = response.replace(/```json|```/g, "").trim();
        const first = response.indexOf("{");
        const last = response.lastIndexOf("}");
        if (first !== -1 && last !== -1) response = response.substring(first, last + 1);

        const result = JSON.parse(response);
        console.log("[AI Orchestrator] ✓ Gemini resource generation succeeded");
        const sanitized = sanitizeResources(result.resources || []);
        
        // If sanitized resources are empty, fall back to generic resources
        if (sanitized.length === 0) {
            console.warn("[AI Orchestrator] AI returned no valid resources after sanitization. Using generic fallback.");
            const fallbackResources = getGenericFallbackResources("gemini-empty-fallback");
            setCachedResources(cacheKey, fallbackResources.resources);
            return { resources: fallbackResources.resources, model: "gemini-empty-fallback" };
        }
        
        RATE_LIMIT_CONFIG.geminiRequestCount++;
        setCachedResources(cacheKey, sanitized);
        return { resources: sanitized, model: "gemini" };
    } catch (geminiError) {
        const errorMsg = geminiError.message || geminiError.toString();
        
        // Check if it's a rate limit error
        if (errorMsg.includes("429") || errorMsg.includes("quota") || errorMsg.includes("Too Many Requests")) {
            const rateLimitInfo = handleGeminiRateLimit(geminiError);
            console.warn(`[AI Orchestrator] Gemini rate limit detected. ${rateLimitInfo.success ? `Will retry after ${rateLimitInfo.retryAfterSeconds}s` : "Could not extract retry info"}`);
        } else {
            console.warn("[AI Orchestrator] Gemini resource generation failed:", errorMsg);
        }

        // Fallback to Cloudflare
        try {
            console.log("[AI Orchestrator] Attempting Cloudflare resource generation fallback...");
            const reply = await chatWithCloudflare(
                "You are an expert career counselor.",
                [],
                `Generate learning resources for a student preparing for ${companyName} in JSON format with categories and resources array. IMPORTANT: Only include real, working, publicly available URLs that actually exist. Do not use placeholder or example links. Every link must start with https:// or http:// and be verified as real. Return only valid JSON.`
            );
            const result = JSON.parse(reply);
            console.log("[AI Orchestrator] ✓ Cloudflare succeeded");
            const sanitized = sanitizeResources(result.resources || []);
            
            // If sanitized resources are valid, return them
            if (sanitized.length > 0) {
                console.log("[AI Orchestrator] ✓ Cloudflare returned valid resources");
                setCachedResources(cacheKey, sanitized);
                return { resources: sanitized, model: "cloudflare" };
            }
            
            // If Cloudflare returned no valid resources, fall back to verified library
            console.warn("[AI Orchestrator] Cloudflare returned no valid resources. Using verified library...");
            const verifiedResources = require("./cloudflare").generateVerifiedResources(companyName);
            setCachedResources(cacheKey, verifiedResources.resources);
            return { resources: verifiedResources.resources, model: "verified-library" };
        } catch (cloudflareError) {
            console.error("[AI Orchestrator] Cloudflare failed:", cloudflareError.message);
            // Fall back to verified library
            console.log("[AI Orchestrator] Using verified library as fallback...");
            const verifiedResources = require("./cloudflare").generateVerifiedResources(companyName);
            setCachedResources(cacheKey, verifiedResources.resources);
            return { resources: verifiedResources.resources, model: "verified-library" };
        }
    }
};
