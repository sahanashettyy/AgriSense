const { success } = require("../utils/response");
const { diagnoseFromImage } = require("../services/diagnoseService");

/**
 * POST /api/diagnose-crop
 * multipart: image (file) + location|region (string)
 */
function diagnoseCrop(req, res) {
  try {
    const location =
      req.body?.location ||
      req.body?.region ||
      req.query?.location ||
      req.query?.region ||
      "";

    const filename = req.file?.originalname || req.file?.filename || "leaf.jpg";

    // Demo never fails: even without a file we return a sensible mock
    const result = diagnoseFromImage({ filename, location });

    return success(
      res,
      {
        ...result,
        uploaded: Boolean(req.file),
        file: req.file
          ? {
              originalname: req.file.originalname,
              mimetype: req.file.mimetype,
              size: req.file.size,
            }
          : null,
      },
      { endpoint: "diagnose-crop" }
    );
  } catch (err) {
    console.error("[diagnose-crop]", err);
    return success(
      res,
      {
        disease_name: "Early Blight",
        confidence_score: 0.9,
        treatment_suggestions: [
          "Remove infected leaves",
          "Apply copper fungicide",
          "Improve airflow around plants",
          "Water at soil line in the morning",
        ],
        region: req.body?.location || req.body?.region || null,
        model: "agrisense-mock-fallback",
        uploaded: Boolean(req.file),
        file: null,
      },
      { endpoint: "diagnose-crop", fallback: true }
    );
  }
}

module.exports = { diagnoseCrop };
