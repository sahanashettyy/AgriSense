/**
 * Soil properties via ISRIC SoilGrids (no API key).
 */
function textureClass(sandPct, clayPct) {
  if (clayPct >= 40) return "Clay";
  if (sandPct >= 70 && clayPct <= 15) return "Sandy";
  if (sandPct >= 50) return "Sandy Loam";
  if (clayPct >= 27 && clayPct < 40) return "Clay Loam";
  if (clayPct < 27 && sandPct < 50) return "Loam";
  return "Loamy";
}

function scale(value, dFactor = 1) {
  if (value == null || Number.isNaN(Number(value))) return null;
  return Number(value) / (dFactor || 1);
}

function pickMean(layer, depthLabel) {
  const depth = layer?.depths?.find((d) => d.label === depthLabel) || layer?.depths?.[0];
  return depth?.values?.mean ?? null;
}

async function getSoilProfile({ latitude, longitude } = {}) {
  try {
    const url = new URL("https://rest.isric.org/soilgrids/v2.0/properties/query");
    url.searchParams.set("lon", String(longitude));
    url.searchParams.set("lat", String(latitude));
    ["clay", "sand", "silt", "phh2o", "soc"].forEach((p) => url.searchParams.append("property", p));
    url.searchParams.append("depth", "0-5cm");
    url.searchParams.append("depth", "5-15cm");
    url.searchParams.set("value", "mean");

    const res = await fetch(url, {
      signal: AbortSignal.timeout(20000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`SoilGrids HTTP ${res.status}`);

    const json = await res.json();
    const layers = json?.properties?.layers || [];

    const byName = Object.fromEntries(layers.map((l) => [l.name, l]));
    const clayFactor = byName.clay?.unit_measure?.d_factor || 10;
    const sandFactor = byName.sand?.unit_measure?.d_factor || 10;
    const siltFactor = byName.silt?.unit_measure?.d_factor || 10;
    const phFactor = byName.phh2o?.unit_measure?.d_factor || 10;
    const socFactor = byName.soc?.unit_measure?.d_factor || 10;

    const clay = scale(pickMean(byName.clay, "0-5cm"), clayFactor);
    const sand = scale(pickMean(byName.sand, "0-5cm"), sandFactor);
    const silt = scale(pickMean(byName.silt, "0-5cm"), siltFactor);
    const ph = scale(pickMean(byName.phh2o, "0-5cm"), phFactor);
    const soc = scale(pickMean(byName.soc, "0-5cm"), socFactor);

    const soil_type = textureClass(sand ?? 0, clay ?? 0);

    return {
      source: "soilgrids",
      soil_type,
      ph: ph != null ? Number(ph.toFixed(2)) : null,
      clay_pct: clay != null ? Number(clay.toFixed(1)) : null,
      sand_pct: sand != null ? Number(sand.toFixed(1)) : null,
      silt_pct: silt != null ? Number(silt.toFixed(1)) : null,
      organic_carbon_g_kg: soc != null ? Number(soc.toFixed(1)) : null,
      depth: "0-5cm",
      live: true,
      note: "Estimates from SoilGrids (250m). Confirm with a local soil test for fertilizer doses.",
    };
  } catch (err) {
    console.warn("[soil] SoilGrids failed:", err.message);
    return {
      source: "fallback",
      soil_type: "Loam",
      ph: 6.8,
      clay_pct: 22,
      sand_pct: 40,
      silt_pct: 38,
      organic_carbon_g_kg: 8,
      depth: "0-5cm",
      live: false,
      note: "Live soil API unavailable — using typical loam profile for demo continuity.",
    };
  }
}

module.exports = { getSoilProfile };
