const { success } = require("../utils/response");
const { getLiveCropRecommendations, REGION_ID_MAP } = require("../services/cropRecService");

/**
 * GET /api/crop-recommendations?regionId=maharashtra&season=kharif
 * POST /api/crop-recommendations { regionId, season, soil?, moisture? }
 */
async function cropRecommendations(req, res) {
  try {
    const src = req.method === "GET" ? req.query : req.body || {};
    const regionId = src.regionId || src.region_id || "maharashtra";
    const region = src.region || REGION_ID_MAP[regionId] || regionId;
    const season = src.season || undefined;
    const soil = src.soil || undefined;
    const moisture = src.moisture || undefined;

    const data = await getLiveCropRecommendations({
      regionId,
      region,
      season,
      soil,
      moisture,
    });

    return success(res, data, {
      endpoint: "crop-recommendations",
      live: Boolean(data.live),
    });
  } catch (err) {
    console.error("[crop-recommendations]", err);
    return success(
      res,
      {
        recommendations: [
          {
            id: "wheat",
            name: "Wheat",
            nameHi: "गेहूँ",
            icon: "🌾",
            suitability: 82,
            yieldRange: "40–50 q/acre",
            waterReq: "Medium",
            profitIndex: "Check local mandi",
            reason: "Fallback recommendation while live services recover.",
            reasonHi: "Fallback recommendation while live services recover.",
          },
        ],
        context: { live: false },
        live: false,
      },
      { endpoint: "crop-recommendations", fallback: true }
    );
  }
}

module.exports = { cropRecommendations };
