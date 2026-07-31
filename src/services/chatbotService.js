/**
 * Real AI chatbot via OpenAI-compatible APIs (OpenRouter / OpenAI).
 * Extracts crop from the user message so replies match what they asked.
 */

const CROP_ALIASES = [
  ["maize", "corn", "मक्का"],
  ["wheat", "गेहूँ", "gehun"],
  ["rice", "paddy", "धान", "चावल"],
  ["tomato", "tomatoes", "टमाटर"],
  ["onion", "onions", "प्याज"],
  ["potato", "आलू"],
  ["cotton", "कपास"],
  ["soybean", "soya", "सोयाबीन"],
  ["sugarcane", "गन्ना"],
  ["chilli", "chili", "मिर्च"],
  ["groundnut", "peanut", "मूंगफली"],
  ["mustard", "सरसों"],
  ["ragi", "millet", "रागी"],
];

function detectCropFromMessage(message = "") {
  const text = String(message).toLowerCase();
  for (const aliases of CROP_ALIASES) {
    if (aliases.some((a) => text.includes(a.toLowerCase()))) {
      return aliases[0];
    }
  }
  return null;
}

function resolveBaseUrl(apiKey) {
  const configured = (process.env.OPENAI_BASE_URL || "").replace(/\/$/, "");
  if (configured) return configured;
  if (String(apiKey).startsWith("sk-or-")) return "https://openrouter.ai/api/v1";
  return "https://api.openai.com/v1";
}

function resolveModel(apiKey) {
  if (process.env.OPENAI_MODEL) return process.env.OPENAI_MODEL;
  if (String(apiKey).startsWith("sk-or-")) return "openai/gpt-4o-mini";
  return "gpt-4o-mini";
}

async function generateAdvisorReply({ message, context = {} }) {
  const apiKey = process.env.OPENAI_API_KEY;
  const detectedCrop = detectCropFromMessage(message);
  const crop = detectedCrop || context.crop || null;
  const region = context.region || context.location || null;

  const enrichedContext = {
    ...context,
    crop,
    region,
    detected_from_message: Boolean(detectedCrop),
  };

  if (!apiKey) {
    console.warn("[chatbot] No OPENAI_API_KEY — using local advisor fallback");
    return {
      reply: localAdvisor(message, enrichedContext),
      source: "local",
      context: enrichedContext,
    };
  }

  try {
    const baseUrl = resolveBaseUrl(apiKey);
    const model = resolveModel(apiKey);

    const systemPrompt = [
      "You are AgriSense, an expert agricultural advisor for Indian smallholder farmers.",
      "Answer ONLY about the crop and topic the farmer asked about.",
      "If they ask about maize/corn, talk about maize — never switch to tomato or another crop unless they ask.",
      "Give concise, practical, actionable advice (4–7 short sentences).",
      "Prefer low-cost, locally available Indian solutions (neem, KVK practices, common fertilizers).",
      "If unsure, say so and recommend a local agri officer or Krishi Vigyan Kendra.",
      "Do not invent fake brand endorsements.",
      crop ? `Active crop focus: ${crop}.` : "No crop pre-selected — infer crop from the user message.",
      region ? `Region: ${region}.` : "",
      context.disease ? `Suspected issue: ${context.disease}.` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    };

    // OpenRouter optional attribution headers
    if (baseUrl.includes("openrouter.ai")) {
      headers["HTTP-Referer"] = "http://localhost:3000";
      headers["X-Title"] = "AgriSense";
    }

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        temperature: 0.5,
        max_tokens: 450,
      }),
      signal: AbortSignal.timeout(25000),
    });

    const json = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.warn(
        "[chatbot] LLM HTTP",
        response.status,
        json?.error?.message || JSON.stringify(json).slice(0, 200)
      );
      return {
        reply: localAdvisor(message, enrichedContext),
        source: "local-fallback",
        context: enrichedContext,
      };
    }

    const reply = json?.choices?.[0]?.message?.content?.trim();
    if (reply) {
      return { reply, source: "llm", context: enrichedContext, model };
    }

    console.warn("[chatbot] Empty LLM content", JSON.stringify(json).slice(0, 200));
  } catch (err) {
    console.warn("[chatbot] LLM call failed:", err.message);
  }

  return {
    reply: localAdvisor(message, enrichedContext),
    source: "local-fallback",
    context: enrichedContext,
  };
}

/**
 * Crop-aware local advisor when LLM is unavailable.
 */
function localAdvisor(message = "", context = {}) {
  const text = String(message).toLowerCase();
  const crop = context.crop || "your crop";
  const region = context.region ? ` in ${context.region}` : "";

  if (/maize|corn|मक्का/.test(text) || crop === "maize") {
    if (/pest|insect|borer|fall|armyworm|सैंकड़ा/.test(text)) {
      return `For maize${region}: scout the underside of leaves and whorls early morning for fall armyworm. Hand-pick egg masses, apply neem oil (5 ml/L) at first signs, and if infestation is heavy use an approved insecticide rotated by mode of action. Avoid late nitrogen excess which attracts pests.`;
    }
    if (/fertiliz|urea|npk|nutrient/.test(text)) {
      return `For maize${region}: apply basal NPK based on soil test, then split nitrogen at knee-high and tasseling. Zinc deficiency is common — if leaves show white midribs, add zinc sulfate as recommended locally. Keep soil moist but not waterlogged.`;
    }
    if (/irrigat|water|drought|rain/.test(text)) {
      return `For maize${region}: critical water stages are knee-high, tasseling, and grain filling. Prefer deep irrigation every 8–12 days rather than light daily sprinkles. Skip irrigation if heavy rain is forecast within 48 hours.`;
    }
    return `For maize${region}: maintain weed-free rows for the first 40 days, ensure good drainage, and watch whorls for armyworm. Ask me specifically about pests, fertilizer, irrigation, or harvest timing for maize and I’ll go deeper.`;
  }

  if (/wheat|गेहूँ/.test(text) || crop === "wheat") {
    return `For wheat${region}: sow at recommended spacing, irrigate at crown root initiation and flowering, and monitor for yellow rust in cool humid weather. Split nitrogen and avoid late heavy irrigation that lodges the crop.`;
  }

  if (/rice|paddy|धान|चावल/.test(text) || crop === "rice") {
    return `For paddy${region}: maintain shallow standing water after transplanting, scout for stem borer and leaf folder, and use need-based nitrogen. Drain fields 7–10 days before harvest for better grain quality.`;
  }

  if (/blight|fungus|spot|mildew|disease|leaf/.test(text)) {
    return `For ${crop}${region}: remove infected leaves, improve airflow, avoid evening overhead watering, and start with neem or a recommended fungicide early. Share a leaf photo in Field Twin for a more specific diagnosis.`;
  }

  if (/price|mandi|market|sell|hold/.test(text)) {
    return `For ${crop}${region}: compare today’s mandi rate with the last 2–3 weeks and nearby markets. Check AgriSense Mandi + Sell/Hold advisor before deciding — rain forecasts often push arrivals up and prices down.`;
  }

  if (/irrigat|water|drought|rain/.test(text)) {
    return `For ${crop}${region}: water deeply and less often; check soil 5–8 cm below the surface before irrigating. Adjust if rain is expected in the next 2 days to reduce disease risk.`;
  }

  if (/pest|insect|aphid|borer|whitefly/.test(text)) {
    return `For ${crop}${region}: scout early morning on leaf undersides. Start with neem-based sprays; use chemical options only after pest thresholds are crossed and rotate active ingredients.`;
  }

  return `I'm your AgriSense advisor. You asked about ${crop}${region}. Tell me whether you need help with pests, disease, fertilizer, irrigation, or mandi timing — and I’ll give step-by-step advice for that crop.`;
}

module.exports = { generateAdvisorReply, detectCropFromMessage };
