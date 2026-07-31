const { resolveLocation } = require("./geoService");
const { getWeatherForecast } = require("./weatherService");
const { getSoilProfile } = require("./soilService");

const FARMER_IN_URL = "https://farmer.in/api/open/prices.json";

/** Agronomic crop profiles scored against live soil + weather + mandi */
const CROP_PROFILES = [
  {
    id: "wheat",
    name: "Wheat",
    nameHi: "गेहूँ",
    icon: "🌾",
    seasons: ["rabi"],
    preferredSoils: ["loam", "clay loam", "sandy loam", "alluvial"],
    waterNeed: "medium",
    phMin: 6.0,
    phMax: 7.5,
    tempMin: 10,
    tempMax: 25,
    yieldRange: "40–52 q/acre",
    waterReq: "Medium",
    regions: ["punjab", "haryana", "uttar pradesh", "madhya pradesh", "rajasthan"],
  },
  {
    id: "rice",
    name: "Paddy / Rice",
    nameHi: "धान / चावल",
    icon: "🍚",
    seasons: ["kharif"],
    preferredSoils: ["clay", "clay loam", "loam"],
    waterNeed: "high",
    phMin: 5.5,
    phMax: 7.0,
    tempMin: 20,
    tempMax: 35,
    yieldRange: "24–32 q/acre",
    waterReq: "High",
    regions: ["west bengal", "uttar pradesh", "punjab", "tamil nadu", "odisha", "andhra pradesh"],
  },
  {
    id: "cotton",
    name: "Cotton",
    nameHi: "कपास",
    icon: "☁️",
    seasons: ["kharif"],
    preferredSoils: ["clay", "clay loam", "black"],
    waterNeed: "medium",
    phMin: 6.0,
    phMax: 8.0,
    tempMin: 21,
    tempMax: 35,
    yieldRange: "12–18 q/acre",
    waterReq: "Medium",
    regions: ["maharashtra", "gujarat", "telangana", "haryana", "punjab"],
  },
  {
    id: "soybean",
    name: "Soybean",
    nameHi: "सोयाबीन",
    icon: "🫘",
    seasons: ["kharif"],
    preferredSoils: ["clay", "clay loam", "loam", "black"],
    waterNeed: "moderate",
    phMin: 6.0,
    phMax: 7.5,
    tempMin: 20,
    tempMax: 32,
    yieldRange: "14–20 q/acre",
    waterReq: "Moderate",
    regions: ["maharashtra", "madhya pradesh", "rajasthan"],
  },
  {
    id: "maize",
    name: "Maize",
    nameHi: "मक्का",
    icon: "🌽",
    seasons: ["kharif", "rabi", "zaid"],
    preferredSoils: ["loam", "sandy loam", "clay loam"],
    waterNeed: "moderate",
    phMin: 5.5,
    phMax: 7.5,
    tempMin: 18,
    tempMax: 32,
    yieldRange: "28–38 q/acre",
    waterReq: "Moderate",
    regions: ["karnataka", "bihar", "madhya pradesh", "maharashtra", "telangana"],
  },
  {
    id: "onion",
    name: "Onion",
    nameHi: "प्याज",
    icon: "🧅",
    seasons: ["rabi", "kharif"],
    preferredSoils: ["loam", "sandy loam", "clay loam"],
    waterNeed: "moderate",
    phMin: 6.0,
    phMax: 7.5,
    tempMin: 13,
    tempMax: 30,
    yieldRange: "100–150 q/acre",
    waterReq: "Moderate",
    regions: ["maharashtra", "karnataka", "gujarat", "madhya pradesh"],
  },
  {
    id: "tomato",
    name: "Tomato",
    nameHi: "टमाटर",
    icon: "🍅",
    seasons: ["rabi", "zaid", "kharif"],
    preferredSoils: ["loam", "sandy loam", "clay loam"],
    waterNeed: "moderate",
    phMin: 6.0,
    phMax: 7.0,
    tempMin: 18,
    tempMax: 30,
    yieldRange: "200–300 q/acre",
    waterReq: "Moderate",
    regions: ["maharashtra", "karnataka", "andhra pradesh", "tamil nadu", "uttar pradesh"],
  },
  {
    id: "potato",
    name: "Potato",
    nameHi: "आलू",
    icon: "🥔",
    seasons: ["rabi"],
    preferredSoils: ["sandy loam", "loam", "sandy"],
    waterNeed: "moderate",
    phMin: 5.2,
    phMax: 6.5,
    tempMin: 10,
    tempMax: 25,
    yieldRange: "120–180 q/acre",
    waterReq: "Medium",
    regions: ["uttar pradesh", "west bengal", "bihar", "punjab"],
  },
  {
    id: "mustard",
    name: "Mustard",
    nameHi: "सरसों",
    icon: "🌼",
    seasons: ["rabi"],
    preferredSoils: ["loam", "sandy loam", "clay loam"],
    waterNeed: "low",
    phMin: 6.0,
    phMax: 7.5,
    tempMin: 10,
    tempMax: 25,
    yieldRange: "10–15 q/acre",
    waterReq: "Low",
    regions: ["rajasthan", "haryana", "madhya pradesh", "uttar pradesh", "punjab"],
  },
  {
    id: "groundnut",
    name: "Groundnut",
    nameHi: "मूंगफली",
    icon: "🥜",
    seasons: ["kharif", "rabi"],
    preferredSoils: ["sandy", "sandy loam", "loam", "red"],
    waterNeed: "low",
    phMin: 6.0,
    phMax: 7.5,
    tempMin: 20,
    tempMax: 35,
    yieldRange: "18–26 q/acre",
    waterReq: "Low–Medium",
    regions: ["gujarat", "andhra pradesh", "tamil nadu", "karnataka", "rajasthan"],
  },
  {
    id: "sugarcane",
    name: "Sugarcane",
    nameHi: "गन्ना",
    icon: "🎋",
    seasons: ["kharif", "rabi"],
    preferredSoils: ["loam", "clay loam", "clay"],
    waterNeed: "high",
    phMin: 6.0,
    phMax: 7.5,
    tempMin: 20,
    tempMax: 35,
    yieldRange: "350–450 q/acre",
    waterReq: "High",
    regions: ["uttar pradesh", "maharashtra", "karnataka", "tamil nadu"],
  },
  {
    id: "chilli",
    name: "Chilli",
    nameHi: "मिर्च",
    icon: "🌶️",
    seasons: ["kharif", "rabi"],
    preferredSoils: ["loam", "sandy loam", "clay loam"],
    waterNeed: "moderate",
    phMin: 6.0,
    phMax: 7.0,
    tempMin: 20,
    tempMax: 32,
    yieldRange: "15–25 q/acre",
    waterReq: "Moderate",
    regions: ["andhra pradesh", "telangana", "karnataka", "madhya pradesh"],
  },
  {
    id: "ragi",
    name: "Finger Millet (Ragi)",
    nameHi: "रागी",
    icon: "🌿",
    seasons: ["kharif"],
    preferredSoils: ["sandy loam", "loam", "red", "sandy"],
    waterNeed: "low",
    phMin: 5.0,
    phMax: 7.5,
    tempMin: 18,
    tempMax: 32,
    yieldRange: "10–15 q/acre",
    waterReq: "Low",
    regions: ["karnataka", "tamil nadu", "andhra pradesh"],
  },
  {
    id: "jute",
    name: "Jute",
    nameHi: "जूट",
    icon: "🎋",
    seasons: ["kharif"],
    preferredSoils: ["clay", "clay loam", "loam"],
    waterNeed: "high",
    phMin: 6.0,
    phMax: 7.5,
    tempMin: 24,
    tempMax: 35,
    yieldRange: "15–22 q/acre",
    waterReq: "High",
    regions: ["west bengal", "bihar", "assam"],
  },
];

const REGION_ID_MAP = {
  punjab: "Punjab",
  maharashtra: "Maharashtra",
  up: "Uttar Pradesh",
  karnataka: "Karnataka",
  tn: "Tamil Nadu",
  wb: "West Bengal",
  gujarat: "Gujarat",
};

let mandiCache = { at: 0, data: null };

function detectSeason(date = new Date()) {
  const m = date.getMonth() + 1; // 1-12
  if (m >= 6 && m <= 10) return "kharif";
  if (m === 11 || m === 12 || m <= 3) return "rabi";
  return "zaid";
}

function soilCategory(soilType = "") {
  const s = String(soilType).toLowerCase();
  if (s.includes("clay") && s.includes("loam")) return "clay loam";
  if (s.includes("sandy") && s.includes("loam")) return "sandy loam";
  if (s.includes("clay")) return "clay";
  if (s.includes("sand")) return "sandy";
  if (s.includes("black")) return "black";
  if (s.includes("red")) return "red";
  if (s.includes("loam")) return "loam";
  return s || "loam";
}

function moistureFromRain(rainMm, rainRisk) {
  if (rainRisk === "high" || (rainMm != null && rainMm >= 25)) return "high";
  if (rainRisk === "low" || (rainMm != null && rainMm < 5)) return "low";
  return "moderate";
}

function mapUiSoilToCategory(uiSoil) {
  const map = {
    loamy: "loam",
    clay: "clay",
    sandy: "sandy",
    black: "black",
    red: "red",
  };
  return map[uiSoil] || uiSoil;
}

async function fetchMandiCatalog() {
  const now = Date.now();
  if (mandiCache.data && now - mandiCache.at < 30 * 60 * 1000) return mandiCache.data;
  try {
    const res = await fetch(FARMER_IN_URL, {
      signal: AbortSignal.timeout(12000),
      headers: { "User-Agent": "AgriSense/1.0", Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`mandi HTTP ${res.status}`);
    const json = await res.json();
    mandiCache = { at: now, data: json };
    return json;
  } catch (err) {
    console.warn("[crop-rec] mandi fetch failed:", err.message);
    return null;
  }
}

function findMandiPrice(catalog, cropId) {
  const list = catalog?.commodities || [];
  const hit =
    list.find((c) => String(c.id).toLowerCase() === cropId) ||
    list.find((c) => String(c.name).toLowerCase().includes(cropId));
  if (!hit || !Number.isFinite(Number(hit.price))) return null;
  return {
    price: Number(hit.price),
    change: Number(hit.change) || 0,
    trend: hit.trend || "same",
    msp: hit.msp ?? null,
    updated: hit.updated || catalog.updated,
  };
}

function scoreCrop(profile, ctx) {
  let score = 55;
  const reasons = [];

  // Season fit
  if (profile.seasons.includes(ctx.season)) {
    score += 14;
    reasons.push(`Fits current ${ctx.season} season.`);
  } else {
    score -= 10;
    reasons.push(`Better suited to ${profile.seasons.join("/")} than ${ctx.season}.`);
  }

  // Region affinity
  const regionKey = ctx.regionKey;
  if (profile.regions.some((r) => regionKey.includes(r) || r.includes(regionKey))) {
    score += 10;
    reasons.push(`Strong traditional fit for ${ctx.regionLabel}.`);
  }

  // Soil match (live SoilGrids)
  const soil = ctx.soilCategory;
  if (profile.preferredSoils.some((p) => soil.includes(p) || p.includes(soil))) {
    score += 12;
    reasons.push(`Live soil type (${ctx.soil.soil_type}) matches crop preference.`);
  } else {
    score -= 6;
    reasons.push(`Soil is ${ctx.soil.soil_type}; crop prefers ${profile.preferredSoils.join(", ")}.`);
  }

  // pH
  if (ctx.soil.ph != null) {
    if (ctx.soil.ph >= profile.phMin && ctx.soil.ph <= profile.phMax) {
      score += 8;
      reasons.push(`Soil pH ${ctx.soil.ph} is in the ideal range.`);
    } else {
      score -= 5;
      reasons.push(`Soil pH ${ctx.soil.ph} is outside ideal ${profile.phMin}–${profile.phMax}.`);
    }
  }

  // Rainfall / moisture
  const rain = ctx.weather.next_3_day_rainfall_mm;
  const need = profile.waterNeed;
  if (need === "high" && (ctx.moisture === "high" || (rain != null && rain >= 15))) {
    score += 10;
    reasons.push(`Upcoming rainfall (~${rain ?? "?"} mm / 3d) supports water-loving crop.`);
  } else if (need === "low" && (ctx.moisture === "low" || (rain != null && rain < 8))) {
    score += 8;
    reasons.push("Low near-term rain favors drought-tolerant crop.");
  } else if (need === "moderate" || need === "medium") {
    score += 5;
    reasons.push("Moderate water demand fits current field moisture outlook.");
  } else if (need === "high" && ctx.moisture === "low") {
    score -= 8;
    reasons.push("Low rainfall outlook may stress this water-intensive crop.");
  }

  // Temperature
  const tmax = ctx.weather.forecast?.[0]?.temp_max_c;
  if (tmax != null) {
    if (tmax >= profile.tempMin && tmax <= profile.tempMax + 5) {
      score += 6;
      reasons.push(`Temperature (~${Math.round(tmax)}°C) is workable for this crop.`);
    } else {
      score -= 4;
      reasons.push(`Temperature (~${Math.round(tmax)}°C) is less ideal.`);
    }
  }

  // Live mandi signal
  let mandi = null;
  if (ctx.mandiByCrop[profile.id]) {
    mandi = ctx.mandiByCrop[profile.id];
    if (mandi.trend === "up" || mandi.change > 0) {
      score += 8;
      reasons.push(`Live mandi ₹${mandi.price}/q trending up (${mandi.change >= 0 ? "+" : ""}${mandi.change}).`);
    } else if (mandi.trend === "down" || mandi.change < -50) {
      score += 2;
      reasons.push(`Live mandi ₹${mandi.price}/q is soft — watch selling window.`);
    } else {
      score += 5;
      reasons.push(`Live mandi reference ₹${mandi.price}/quintal.`);
    }
  }

  score = Math.max(45, Math.min(99, Math.round(score)));

  const profitIndex = mandi
    ? `Live ₹${mandi.price.toLocaleString("en-IN")}/q${mandi.msp ? ` · MSP ₹${mandi.msp}` : ""}`
    : "Check local mandi";

  return {
    id: profile.id,
    name: profile.name,
    nameHi: profile.nameHi,
    icon: profile.icon,
    suitability: score,
    yieldRange: profile.yieldRange,
    waterReq: profile.waterReq,
    profitIndex,
    reason: reasons.slice(0, 3).join(" "),
    reasonHi: reasons.slice(0, 3).join(" "),
    mandi_price: mandi?.price ?? null,
    mandi_trend: mandi?.trend ?? null,
  };
}

/**
 * Live crop recommendations using SoilGrids + Open-Meteo + farmer.in mandi.
 */
async function getLiveCropRecommendations({
  regionId,
  region,
  season,
  soil: soilOverride,
  moisture: moistureOverride,
} = {}) {
  const regionLabel =
    region || REGION_ID_MAP[regionId] || regionId || "Maharashtra";

  const location = await resolveLocation({ region: regionLabel });
  const [weather, soil, mandiCatalog] = await Promise.all([
    getWeatherForecast({
      latitude: location.latitude,
      longitude: location.longitude,
    }),
    getSoilProfile({
      latitude: location.latitude,
      longitude: location.longitude,
    }),
    fetchMandiCatalog(),
  ]);

  const activeSeason = season || detectSeason();
  const liveSoilCategory = soilCategory(soil.soil_type);
  const uiSoilCategory = soilOverride ? mapUiSoilToCategory(soilOverride) : null;
  const effectiveSoilCategory = uiSoilCategory || liveSoilCategory;

  const liveMoisture = moistureFromRain(
    weather.next_3_day_rainfall_mm,
    weather.rain_risk
  );
  const effectiveMoisture = moistureOverride || liveMoisture;

  const regionKey = regionLabel.toLowerCase();

  const mandiByCrop = {};
  for (const p of CROP_PROFILES) {
    const m = findMandiPrice(mandiCatalog, p.id);
    if (m) mandiByCrop[p.id] = m;
  }

  const ctx = {
    season: activeSeason,
    regionLabel,
    regionKey,
    soil: {
      ...soil,
      soil_type: uiSoilCategory
        ? `${soil.soil_type} (adjusted: ${soilOverride})`
        : soil.soil_type,
    },
    soilCategory: effectiveSoilCategory,
    weather,
    moisture: effectiveMoisture,
    mandiByCrop,
  };

  const ranked = CROP_PROFILES.map((p) => scoreCrop(p, ctx)).sort(
    (a, b) => b.suitability - a.suitability
  );

  const top = ranked.slice(0, 6);

  return {
    recommendations: top,
    context: {
      location: {
        label: location.label,
        latitude: location.latitude,
        longitude: location.longitude,
        source: location.source,
      },
      season: activeSeason,
      season_source: season ? "user" : "calendar",
      soil: {
        detected_type: soil.soil_type,
        ph: soil.ph,
        clay_pct: soil.clay_pct,
        sand_pct: soil.sand_pct,
        live: soil.live,
        source: soil.source,
        effective_category: effectiveSoilCategory,
      },
      weather: {
        rain_risk: weather.rain_risk,
        next_3_day_rainfall_mm: weather.next_3_day_rainfall_mm,
        temp_max_c: weather.forecast?.[0]?.temp_max_c ?? null,
        moisture_level: effectiveMoisture,
        live: weather.live,
        source: weather.source,
      },
      mandi: {
        live: Boolean(mandiCatalog),
        source: mandiCatalog ? "farmer.in" : "unavailable",
        updated: mandiCatalog?.updated || null,
      },
    },
    live: Boolean(soil.live || weather.live || mandiCatalog),
    generated_at: new Date().toISOString(),
  };
}

module.exports = {
  getLiveCropRecommendations,
  detectSeason,
  REGION_ID_MAP,
};
