/**
 * Live weather + rainfall via Open-Meteo (no API key).
 */
async function getWeatherForecast({ latitude, longitude } = {}) {
  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(latitude));
    url.searchParams.set("longitude", String(longitude));
    url.searchParams.set(
      "daily",
      "precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min"
    );
    url.searchParams.set("timezone", "Asia/Kolkata");
    url.searchParams.set("forecast_days", "7");

    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);

    const json = await res.json();
    const days = json.daily?.time || [];
    const rain = json.daily?.precipitation_sum || [];
    const rainProb = json.daily?.precipitation_probability_max || [];
    const tmax = json.daily?.temperature_2m_max || [];
    const tmin = json.daily?.temperature_2m_min || [];

    const forecast = days.map((date, i) => ({
      date,
      rainfall_mm: rain[i] ?? 0,
      rain_probability_pct: rainProb[i] ?? null,
      temp_max_c: tmax[i] ?? null,
      temp_min_c: tmin[i] ?? null,
    }));

    const next3Rain = forecast.slice(0, 3).reduce((s, d) => s + (d.rainfall_mm || 0), 0);
    const next3Prob = forecast
      .slice(0, 3)
      .map((d) => d.rain_probability_pct || 0)
      .reduce((a, b) => Math.max(a, b), 0);

    let rain_risk = "low";
    if (next3Rain >= 25 || next3Prob >= 70) rain_risk = "high";
    else if (next3Rain >= 8 || next3Prob >= 40) rain_risk = "moderate";

    return {
      source: "open-meteo",
      rain_risk,
      next_3_day_rainfall_mm: Number(next3Rain.toFixed(1)),
      max_rain_probability_pct: next3Prob,
      harvest_pressure:
        rain_risk === "high" ? "elevated arrivals expected" : "normal market arrivals",
      summary:
        rain_risk === "high"
          ? "Wet spell likely — quality risk for open storage and higher mandi arrivals."
          : rain_risk === "moderate"
            ? "Mixed conditions — monitor 3-day forecast before delaying sale."
            : "Relatively dry window — storage and transport conditions look favorable.",
      forecast,
      live: true,
    };
  } catch (err) {
    console.warn("[weather] Open-Meteo failed:", err.message);
    return {
      source: "fallback",
      rain_risk: "moderate",
      next_3_day_rainfall_mm: null,
      max_rain_probability_pct: null,
      harvest_pressure: "normal market arrivals",
      summary: "Live weather unavailable — using cautious moderate rain risk.",
      forecast: [],
      live: false,
    };
  }
}

module.exports = { getWeatherForecast };
