const { success } = require("../utils/response");
const { resolveLocation } = require("../services/geoService");
const { getWeatherForecast } = require("../services/weatherService");
const { getSoilProfile } = require("../services/soilService");

/**
 * GET /api/field-context?region=Pune
 * or ?lat=18.52&lon=73.85
 * Returns live rainfall forecast + soil profile for the farm location.
 */
async function fieldContext(req, res) {
  try {
    const region = req.query?.region || req.query?.location || req.query?.place;
    const lat = req.query?.lat || req.query?.latitude;
    const lon = req.query?.lon || req.query?.longitude || req.query?.lng;

    const location = await resolveLocation({ lat, lon, region });
    const [weather, soil] = await Promise.all([
      getWeatherForecast({
        latitude: location.latitude,
        longitude: location.longitude,
      }),
      getSoilProfile({
        latitude: location.latitude,
        longitude: location.longitude,
      }),
    ]);

    return success(
      res,
      {
        location: {
          label: location.label,
          latitude: location.latitude,
          longitude: location.longitude,
          source: location.source,
        },
        rainfall: weather,
        soil,
      },
      { endpoint: "field-context" }
    );
  } catch (err) {
    console.error("[field-context]", err);
    return success(
      res,
      {
        location: { label: req.query?.region || "India", latitude: 20.59, longitude: 78.96 },
        rainfall: {
          source: "fallback",
          rain_risk: "moderate",
          summary: "Live weather unavailable.",
          live: false,
          forecast: [],
        },
        soil: {
          source: "fallback",
          soil_type: "Loam",
          ph: 6.8,
          live: false,
        },
      },
      { endpoint: "field-context", fallback: true }
    );
  }
}

module.exports = { fieldContext };
