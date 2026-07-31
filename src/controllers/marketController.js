const { success } = require("../utils/response");
const { buildPriceTrend, getSellHoldAdvice } = require("../services/marketService");

/**
 * GET /api/market-trends?crop=&region=
 */
async function marketTrends(req, res) {
  try {
    const crop = req.query?.crop || req.query?.crop_name || "tomato";
    const region = req.query?.region || req.query?.location || "Maharashtra";

    const data = await buildPriceTrend(crop, region);
    return success(res, data, { endpoint: "market-trends", live: Boolean(data.live) });
  } catch (err) {
    console.error("[market-trends]", err);
    return success(
      res,
      {
        crop: "tomato",
        region: "Maharashtra",
        unit: "INR/quintal",
        current_mandi_price: 2200,
        change_pct: 2.5,
        trend_direction: "up",
        history: [
          { date: "2026-06-19", price: 2050, unit: "INR/quintal" },
          { date: "2026-06-26", price: 2100, unit: "INR/quintal" },
          { date: "2026-07-03", price: 2080, unit: "INR/quintal" },
          { date: "2026-07-10", price: 2150, unit: "INR/quintal" },
          { date: "2026-07-17", price: 2180, unit: "INR/quintal" },
          { date: "2026-07-24", price: 2200, unit: "INR/quintal" },
        ],
        live: false,
        source: "fallback",
      },
      { endpoint: "market-trends", fallback: true }
    );
  }
}

/**
 * POST /api/sell-hold-advice
 * body: { crop, current_price, region, lat?, lon? }
 */
async function sellHoldAdvice(req, res) {
  try {
    const crop = req.body?.crop || req.body?.crop_name || "tomato";
    const region = req.body?.region || req.body?.location || "Maharashtra";
    const lat = req.body?.lat || req.body?.latitude;
    const lon = req.body?.lon || req.body?.longitude || req.body?.lng;
    const rawPrice = req.body?.current_price ?? req.body?.price ?? req.body?.currentMarketPrice;
    const current_price =
      rawPrice === undefined || rawPrice === null || rawPrice === ""
        ? undefined
        : Number(rawPrice);

    const data = await getSellHoldAdvice({
      crop,
      region,
      lat,
      lon,
      current_price: Number.isFinite(current_price) ? current_price : undefined,
    });

    return success(res, data, {
      endpoint: "sell-hold-advice",
      live: Boolean(data.market_snapshot?.live || data.weather_outlook?.live),
    });
  } catch (err) {
    console.error("[sell-hold-advice]", err);
    return success(
      res,
      {
        recommendation: "Hold",
        reasoning: [
          "Unable to compute live advice — defaulting to a cautious hold.",
          "Recheck mandi prices tomorrow morning before selling perishable produce.",
        ],
        weather_outlook: {
          rain_risk: "moderate",
          harvest_pressure: "normal market arrivals",
          summary: "Monitor local forecast and mandi arrivals.",
          live: false,
        },
        market_snapshot: {
          crop: req.body?.crop || "tomato",
          region: req.body?.region || "Maharashtra",
          current_price: Number(req.body?.current_price) || 2200,
          recent_average: 2100,
          trend_direction: "stable",
          change_pct: 0,
          live: false,
        },
      },
      { endpoint: "sell-hold-advice", fallback: true }
    );
  }
}

module.exports = { marketTrends, sellHoldAdvice };
