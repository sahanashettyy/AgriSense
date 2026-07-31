const { success, fail } = require("../utils/response");
const { translateText } = require("../services/translateService");

/**
 * POST /api/translate
 * body: { text|message, target_language|targetLang|lang }
 */
function translate(req, res) {
  try {
    const text = req.body?.text ?? req.body?.message ?? "";
    const targetLang =
      req.body?.target_language ||
      req.body?.targetLang ||
      req.body?.lang ||
      req.body?.language ||
      "hi";

    if (text === undefined || text === null) {
      return fail(res, "text is required", 400);
    }

    const data = translateText(String(text), String(targetLang));

    return success(res, data, { endpoint: "translate" });
  } catch (err) {
    console.error("[translate]", err);
    const text = String(req.body?.text ?? req.body?.message ?? "");
    return success(
      res,
      {
        original_text: text,
        translated_text: text,
        target_language: req.body?.target_language || "hi",
        language_name: "Hindi",
        method: "error-fallback",
        note: "Translation service recovered with passthrough for demo safety.",
      },
      { endpoint: "translate", fallback: true }
    );
  }
}

module.exports = { translate };
