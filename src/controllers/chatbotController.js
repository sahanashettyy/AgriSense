const { success, fail } = require("../utils/response");
const { generateAdvisorReply } = require("../services/chatbotService");

/**
 * POST /api/chatbot
 * body: { message|query|text, context? }
 */
async function chatbot(req, res) {
  try {
    const message =
      req.body?.message || req.body?.query || req.body?.text || req.body?.prompt || "";

    if (!String(message).trim()) {
      return fail(res, "message is required", 400);
    }

    const context = req.body?.context || {
      crop: req.body?.crop,
      region: req.body?.region || req.body?.location,
      disease: req.body?.disease,
    };

    const result = await generateAdvisorReply({
      message: String(message),
      context,
    });

    return success(
      res,
      {
        reply: result.reply,
        role: "assistant",
        source: result.source,
        model: result.model || null,
        context: result.context || context,
      },
      { endpoint: "chatbot", source: result.source }
    );
  } catch (err) {
    console.error("[chatbot]", err);
    return success(
      res,
      {
        reply:
          "I'm having trouble reaching the AI service right now. Please rephrase your crop question (for example: 'How do I control fall armyworm in maize?') and try again.",
        role: "assistant",
        source: "fallback",
        context: req.body?.context || {},
      },
      { endpoint: "chatbot", fallback: true }
    );
  }
}

module.exports = { chatbot };
