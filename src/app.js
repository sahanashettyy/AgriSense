const express = require("express");
const cors = require("cors");
const apiRoutes = require("./routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { success } = require("./utils/response");

function createApp() {
  const app = express();

  // Fully open CORS for local + v0.dev frontends
  app.use(
    cors({
      origin: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
      credentials: true,
    })
  );

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.get("/", (_req, res) => {
    return success(res, {
      name: "AgriSense API",
      version: "1.0.0",
      status: "ok",
      endpoints: [
        "POST /api/auth/register",
        "POST /api/auth/login",
        "POST /api/auth/verify-otp",
        "POST /api/auth/resend-otp",
        "GET  /api/auth/me",
        "POST /api/diagnose-crop",
        "POST /api/chatbot",
        "GET  /api/market-trends",
        "POST /api/sell-hold-advice",
        "POST /api/translate",
        "GET  /api/field-context",
        "GET|POST /api/crop-recommendations",
      ],
      data_sources: {
        mandi: "farmer.in (Agmarknet-sourced, no key)",
        weather: "Open-Meteo (no key)",
        soil: "SoilGrids / ISRIC (no key)",
        crop_rec: "SoilGrids + Open-Meteo + farmer.in",
        otp: "Fast2SMS",
      },
    });
  });

  app.get("/health", (_req, res) => {
    return success(res, { status: "healthy" });
  });

  app.use("/api", apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
