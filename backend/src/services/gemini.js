const { GoogleGenerativeAI } = require("@google/generative-ai"); // Corrected import

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

module.exports = {
    // Added 'async' and the function parameters/opening brace
    generateAIAnalysis: async function (studentData) {
        try {
            const model = genAI.getGenerativeModel({
                model: "models/gemini-1.5-flash", // ✅ CORRECT
            });

            const prompt = `
      You are a placement expert.

      Analyze this student:
      ${JSON.stringify(studentData)}

      Give:
      1. Reasons for placement probability
      2. Strengths
      3. Weaknesses
      4. Action plan (step-by-step)

      Keep it simple and practical.
      `;

            const result = await model.generateContent(prompt);
            const response = await result.response.text(); // Await the text() call

            return response;
        } catch (error) {
            console.error("Gemini Error:", error);
            return "AI analysis unavailable.";
        }
    }
};
