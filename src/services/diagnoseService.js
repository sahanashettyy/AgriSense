const { DISEASE_PROFILES } = require("../data/mocks");

/**
 * Deterministic mock diagnosis from filename + region so demos feel consistent.
 */
function diagnoseFromImage({ filename = "", location = "" } = {}) {
  const haystack = `${filename} ${location}`.toLowerCase();

  let profile = DISEASE_PROFILES[DISEASE_PROFILES.length - 1]; // Healthy default

  if (/blight|early/.test(haystack)) {
    profile = DISEASE_PROFILES.find((d) => d.disease_name === "Early Blight");
  } else if (/late/.test(haystack)) {
    profile = DISEASE_PROFILES.find((d) => d.disease_name === "Late Blight");
  } else if (/mildew|powder/.test(haystack)) {
    profile = DISEASE_PROFILES.find((d) => d.disease_name === "Powdery Mildew");
  } else if (/spot|brown|yellow/.test(haystack)) {
    profile = DISEASE_PROFILES.find((d) => d.disease_name === "Leaf Spot");
  } else if (/healthy|green|ok/.test(haystack)) {
    profile = DISEASE_PROFILES.find((d) => d.disease_name === "Healthy");
  } else {
    // Hash filename length into a disease for variety during live demos
    const idx = (filename.length + location.length) % DISEASE_PROFILES.length;
    profile = DISEASE_PROFILES[idx];
  }

  const regionNote = location
    ? `Region context: ${location}. Adjust spray intervals if humidity is high.`
    : "No region provided — use local extension guidelines for spray timing.";

  return {
    disease_name: profile.disease_name,
    confidence_score: profile.confidence_score,
    treatment_suggestions: [...profile.treatment_suggestions, regionNote],
    region: location || null,
    model: "agrisense-mock-v1",
  };
}

module.exports = { diagnoseFromImage };
