// controllers/predict_ai.controller.js

const { orchestrateAnalyzeResult, orchestrateChat } = require("../services/aiOrchestrator");

// ─── AI Analysis (replaces "Why This Prediction") ────────────────────────────
exports.analyzeResultWithAI = async (req, res) => {
    try {
        const resultData = req.body;

        const { result, model } = await orchestrateAnalyzeResult(resultData);
        console.log(`[Controller] Result analysis completed using: ${model}`);
        res.json({
            ...result,
            model: model, // Include which AI model was used
        });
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

        const { reply, model } = await orchestrateChat(resultData, history, message);
        console.log(`[Controller] Chat completed using: ${model}`);
        res.json({ 
            reply,
            model: model, // Include which AI model was used
        });

    } catch (error) {
        console.error("chatWithAI error:", error.message);
        res.status(500).json({ error: "AI is overwhelmed right now. Try again in a minute." });
    }
};

