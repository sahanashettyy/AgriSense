const { MARKET_BASE, REGION_BIAS } = require("../data/mocks");
const { resolveLocation } = require("./geoService");
const { getWeatherForecast } = require("./weatherService");

const FARMER_IN_URL = "https://farmer.in/api/open/prices.json";
const CROP_ALIASES = {
  tomato: ["tomato", "tamatar"],
  onion: ["onion", "pyaz"],
  potato: ["potato", "aloo"],
  wheat: ["wheat"],
  rice: ["rice", "paddy", "rice (paddy)"],
  cotton: ["cotton"],
  maize: ["maize", "corn"],
  chilli: ["chilli", "chili", "red chilli", "mirch"],
  soybean: ["soybean", "soya"],
  sugarcane: ["sugarcane"],
  mustard: ["mustard"],
  groundnut: ["groundnut", "peanut"],
};

let priceCache = { at: 0, data: null };

function normalizeKey(value = "") {
  return String(value).trim().toLowerCase();
}

function getMarketConfig(cropName) {
  const key = normalizeKey(cropName);
  return MARKET_BASE[key] || MARKET_BASE.default;
}

function getRegionMultiplier(region) {
  const key = normalizeKey(region);
  return REGION_BIAS[key] ?? REGION_BIAS.default;
}

async function fetchLiveMandiCatalog() {
  const now = Date.now();
  if (priceCache.data && now - priceCache.at < 30 * 60 * 1000) {
    return priceCache.data;
  }

  const res = await fetch(FARMER_IN_URL, {
    signal: AbortSignal.timeout(12000),
    headers: { "User-Agent": "AgriSense/1.0", Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`farmer.in HTTP ${res.status}`);

  const json = await res.json();
  priceCache = { at: now, data: json };
  return json;
}

function matchCommodity(catalog, cropName) {
  const key = normalizeKey(cropName);
  const aliases = CROP_ALIASES[key] || [key];
  const list = catalog?.commodities || [];

  return (
    list.find((c) => normalizeKey(c.id) === key) ||
    list.find((c) => aliases.some((a) => normalizeKey(c.name).includes(a))) ||
    list.find((c) => normalizeKey(c.name) === key) ||
    null
  );
}

function buildSyntheticHistory(currentPrice, changeAbs, weeks = 6, unit = "INR/quintal") {
  const points = [];
  const now = new Date();
  const dailyish = Number(changeAbs) || 0;
  // Approximate prior weeks from today's move so charts aren't empty
  let price = currentPrice;

  for (let i = 0; i < weeks; i += 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - (weeks - 1 - i) * 7);
    if (i === weeks - 1) {
      price = currentPrice;
    } else {
      const step = dailyish * (weeks - 1 - i) * 0.35;
      price = Math.max(100, Math.round(currentPrice - step));
    }
    points.push({ date: d.toISOString().slice(0, 10), price, unit });
  }
  return points;
}

function buildMockTrend(cropName, region, weeks = 6) {
  const config = getMarketConfig(cropName);
  const multiplier = getRegionMultiplier(region);
  const points = [];
  const now = new Date();

  let seed = [...`${normalizeKey(cropName)}|${normalizeKey(region)}`].reduce(
    (acc, ch) => acc + ch.charCodeAt(0),
    0
  );
  const next = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  for (let i = weeks - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - i * 7);
    const wave = Math.sin((weeks - i) * 0.9 + seed * 0.01) * config.volatility * 0.45;
    const noise = (next() - 0.5) * config.volatility;
    const price = Math.round((config.base + wave + noise) * multiplier);
    points.push({ date: d.toISOString().slice(0, 10), price, unit: config.unit });
  }

  const current_mandi_price = points[points.length - 1].price;
  const previous = points[points.length - 2]?.price ?? current_mandi_price;
  const change_pct =
    previous === 0 ? 0 : Number((((current_mandi_price - previous) / previous) * 100).toFixed(2));

  return {
    crop: cropName || "unknown",
    region: region || "India",
    unit: config.unit,
    current_mandi_price,
    change_pct,
    trend_direction: change_pct > 1 ? "up" : change_pct < -1 ? "down" : "stable",
    history: points,
    source: "mock",
    live: false,
    attribution: null,
  };
}

/**
 * Live mandi snapshot (farmer.in / Agmarknet-sourced) with mock fallback.
 */
async function buildPriceTrend(cropName, region, weeks = 6) {
  try {
    const catalog = await fetchLiveMandiCatalog();
    const hit = matchCommodity(catalog, cropName);

    if (!hit || !Number.isFinite(Number(hit.price))) {
      return buildMockTrend(cropName, region, weeks);
    }

    const current = Number(hit.price);
    const change = Number(hit.change) || 0;
    const previous = current - change;
    const change_pct =
      previous === 0 ? 0 : Number((((current - previous) / previous) * 100).toFixed(2));
    const trend_direction =
      hit.trend === "up" || change_pct > 1
        ? "up"
        : hit.trend === "down" || change_pct < -1
          ? "down"
          : "stable";

    const unit = hit.unit === "quintal" ? "INR/quintal" : hit.unit || "INR/quintal";
    const history = buildSyntheticHistory(current, change, weeks, unit);

    return {
      crop: hit.name || cropName,
      region: region || "India",
      unit,
      current_mandi_price: current,
      min_price: hit.min ?? null,
      max_price: hit.max ?? null,
      msp: hit.msp ?? null,
      change_abs: change,
      change_pct,
      trend_direction,
      history,
      major_states: hit.major_states || [],
      updated: hit.updated || catalog.updated || null,
      source: "farmer.in",
      live: true,
      attribution: catalog.attribution || "Agmarknet / Government of India via farmer.in",
      note: "National modal-style rates. Always confirm today's local mandi rate before selling.",
    };
  } catch (err) {
    console.warn("[market] live mandi fetch failed:", err.message);
    return buildMockTrend(cropName, region, weeks);
  }
}

/**
 * Sell/Hold using live mandi + live rainfall forecast.
 */
async function getSellHoldAdvice({ crop, current_price, region, lat, lon } = {}) {
  const trend = await buildPriceTrend(crop, region);
  const location = await resolveLocation({ lat, lon, region });
  const weather = await getWeatherForecast({
    latitude: location.latitude,
    longitude: location.longitude,
  });

  const price =
    typeof current_price === "number" && !Number.isNaN(current_price)
      ? current_price
      : trend.current_mandi_price;

  const avg =
    trend.history.reduce((sum, p) => sum + p.price, 0) / Math.max(trend.history.length, 1);

  const rainRisk = weather.rain_risk || "moderate";
  const harvestPressure = weather.harvest_pressure;

  let recommendation = "Hold";
  const reasons = [];

  if (price >= avg * 1.06 && trend.trend_direction !== "down") {
    recommendation = "Sell Now";
    reasons.push(
      `Current price (₹${price}) is above the recent average (₹${Math.round(avg)}).`
    );
    reasons.push("Capturing strength now reduces downside if arrivals increase.");
  } else if (trend.trend_direction === "up" && rainRisk !== "high") {
    recommendation = "Hold";
    reasons.push("Prices have been trending upward recently.");
    reasons.push("Weather risk looks manageable, so waiting a few days may improve returns.");
  } else if (rainRisk === "high") {
    recommendation = "Sell Now";
    reasons.push(
      `Forecast shows ${rainRisk} rain risk near ${location.label} (~${weather.next_3_day_rainfall_mm ?? "?"} mm next 3 days), which often increases supply.`
    );
    reasons.push(`Market note: ${harvestPressure}.`);
  } else if (price < avg * 0.94) {
    recommendation = "Hold";
    reasons.push(
      `Current price (₹${price}) is below the recent average (₹${Math.round(avg)}).`
    );
    reasons.push("Holding briefly may help if quality can be maintained in storage.");
  } else {
    recommendation = trend.trend_direction === "down" ? "Sell Now" : "Hold";
    reasons.push(
      `Recent trend is ${trend.trend_direction} with a change of ${trend.change_pct}%.`
    );
    reasons.push(`Live weather rain risk: ${rainRisk}; ${harvestPressure}.`);
  }

  if (trend.live) {
    reasons.push(
      `Mandi reference from ${trend.source} (updated ${trend.updated || "today"}). Confirm local mandi before sale.`
    );
  }

  return {
    recommendation,
    reasoning: reasons,
    weather_outlook: {
      rain_risk: rainRisk,
      harvest_pressure: harvestPressure,
      summary: weather.summary,
      next_3_day_rainfall_mm: weather.next_3_day_rainfall_mm,
      location: location.label,
      source: weather.source,
      live: weather.live,
    },
    market_snapshot: {
      crop: trend.crop || crop || "unknown",
      region: region || "India",
      current_price: price,
      recent_average: Math.round(avg),
      trend_direction: trend.trend_direction,
      change_pct: trend.change_pct,
      msp: trend.msp ?? null,
      source: trend.source,
      live: trend.live,
    },
  };
}

module.exports = { buildPriceTrend, getSellHoldAdvice };
