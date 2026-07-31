const REGION_COORDS = {
  maharashtra: { lat: 19.7515, lon: 75.7139, label: "Maharashtra" },
  pune: { lat: 18.5204, lon: 73.8567, label: "Pune" },
  mumbai: { lat: 19.076, lon: 72.8777, label: "Mumbai" },
  nashik: { lat: 19.9975, lon: 73.7898, label: "Nashik" },
  nagpur: { lat: 21.1458, lon: 79.0882, label: "Nagpur" },
  punjab: { lat: 31.1471, lon: 75.3412, label: "Punjab" },
  ludhiana: { lat: 30.901, lon: 75.8573, label: "Ludhiana" },
  haryana: { lat: 29.0588, lon: 76.0856, label: "Haryana" },
  karnataka: { lat: 15.3173, lon: 75.7139, label: "Karnataka" },
  bengaluru: { lat: 12.9716, lon: 77.5946, label: "Bengaluru" },
  "tamil nadu": { lat: 11.1271, lon: 78.6569, label: "Tamil Nadu" },
  chennai: { lat: 13.0827, lon: 80.2707, label: "Chennai" },
  "uttar pradesh": { lat: 26.8467, lon: 80.9462, label: "Uttar Pradesh" },
  lucknow: { lat: 26.8467, lon: 80.9462, label: "Lucknow" },
  gujarat: { lat: 22.2587, lon: 71.1924, label: "Gujarat" },
  rajasthan: { lat: 27.0238, lon: 74.2179, label: "Rajasthan" },
  "madhya pradesh": { lat: 22.9734, lon: 78.6569, label: "Madhya Pradesh" },
  "west bengal": { lat: 22.9868, lon: 87.855, label: "West Bengal" },
  bihar: { lat: 25.0961, lon: 85.3131, label: "Bihar" },
  telangana: { lat: 18.1124, lon: 79.0193, label: "Telangana" },
  hyderabad: { lat: 17.385, lon: 78.4867, label: "Hyderabad" },
  "andhra pradesh": { lat: 15.9129, lon: 79.74, label: "Andhra Pradesh" },
  odisha: { lat: 20.9517, lon: 85.0985, label: "Odisha" },
  delhi: { lat: 28.6139, lon: 77.209, label: "Delhi" },
  india: { lat: 20.5937, lon: 78.9629, label: "India" },
};

/**
 * Resolve lat/lon from explicit coords or a region/city name.
 * Uses Open-Meteo geocoding (no API key).
 */
async function resolveLocation({ lat, lon, region, location } = {}) {
  const parsedLat = Number(lat);
  const parsedLon = Number(lon);

  if (Number.isFinite(parsedLat) && Number.isFinite(parsedLon)) {
    return {
      latitude: parsedLat,
      longitude: parsedLon,
      label: region || location || `${parsedLat.toFixed(2)}, ${parsedLon.toFixed(2)}`,
      source: "coords",
    };
  }

  const query = String(region || location || "").trim();
  if (!query) {
    return { ...REGION_COORDS.india, latitude: REGION_COORDS.india.lat, longitude: REGION_COORDS.india.lon, source: "default" };
  }

  const key = query.toLowerCase();
  if (REGION_COORDS[key]) {
    const hit = REGION_COORDS[key];
    return {
      latitude: hit.lat,
      longitude: hit.lon,
      label: hit.label,
      source: "region-map",
    };
  }

  try {
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.searchParams.set("name", query);
    url.searchParams.set("count", "1");
    url.searchParams.set("language", "en");
    url.searchParams.set("format", "json");
    url.searchParams.set("countryCode", "IN");

    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (res.ok) {
      const json = await res.json();
      const first = json?.results?.[0];
      if (first) {
        return {
          latitude: first.latitude,
          longitude: first.longitude,
          label: [first.name, first.admin1, first.country].filter(Boolean).join(", "),
          source: "open-meteo-geocoding",
        };
      }
    }
  } catch (err) {
    console.warn("[geo] geocoding failed:", err.message);
  }

  return {
    latitude: REGION_COORDS.india.lat,
    longitude: REGION_COORDS.india.lon,
    label: query || "India",
    source: "fallback",
  };
}

module.exports = { resolveLocation, REGION_COORDS };
