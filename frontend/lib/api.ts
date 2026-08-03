/**
 * AgriSense frontend → Express backend client.
 * On Vercel: uses relative /api path (same domain)
 * Local: http://localhost:5000
 */

const API_BASE =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_URL) ||
  (typeof window !== "undefined" && window.location.hostname !== "localhost"
    ? "/api"
    : "http://localhost:5000");

export const REGION_LABELS: Record<string, string> = {
  punjab: "Punjab",
  maharashtra: "Maharashtra",
  up: "Uttar Pradesh",
  karnataka: "Karnataka",
  tn: "Tamil Nadu",
  wb: "West Bengal",
  gujarat: "Gujarat",
};

type Envelope<T> = {
  success: boolean;
  data: T;
  meta?: Record<string, unknown>;
  error?: { message: string };
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const isFormData =
    typeof FormData !== "undefined" && init?.body instanceof FormData;

  const headers = new Headers(init?.headers || {});
  if (isFormData) {
    // Browser must set multipart boundary itself
    headers.delete("Content-Type");
  } else if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new Error(
      `Cannot reach AgriSense API at ${API_BASE}. Make sure the backend is running (npm run dev).`,
    );
  }

  let json: Envelope<T>;
  try {
    json = (await res.json()) as Envelope<T>;
  } catch {
    throw new Error(`Bad response from API (${res.status})`);
  }

  if (!res.ok || json.success === false) {
    throw new Error(json.error?.message || `API error ${res.status}`);
  }
  return json.data;
}

export type MarketTrend = {
  crop: string;
  region: string;
  unit: string;
  current_mandi_price: number;
  change_pct: number;
  trend_direction: string;
  history: { date: string; price: number; unit: string }[];
  live?: boolean;
  source?: string;
  msp?: number | null;
  attribution?: string | null;
  note?: string;
  updated?: string | null;
  major_states?: string[];
  min_price?: number | null;
  max_price?: number | null;
};

export type SellHoldAdvice = {
  recommendation: "Sell Now" | "Hold" | string;
  reasoning: string[];
  weather_outlook: {
    rain_risk: string;
    harvest_pressure: string;
    summary: string;
    next_3_day_rainfall_mm?: number | null;
    location?: string;
    live?: boolean;
  };
  market_snapshot: {
    crop: string;
    region: string;
    current_price: number;
    recent_average: number;
    trend_direction: string;
    change_pct: number;
    live?: boolean;
  };
};

export type ChatbotReply = {
  reply: string;
  role: string;
  source: string;
};

export type DiagnoseResult = {
  disease_name: string;
  confidence_score: number;
  treatment_suggestions: string[];
  region?: string | null;
  uploaded?: boolean;
};

export type FieldContext = {
  location: {
    label: string;
    latitude: number;
    longitude: number;
    source: string;
  };
  rainfall: {
    source: string;
    rain_risk: string;
    next_3_day_rainfall_mm?: number | null;
    summary: string;
    live?: boolean;
    forecast?: {
      date: string;
      rainfall_mm: number;
      temp_max_c: number | null;
      temp_min_c: number | null;
    }[];
  };
  soil: {
    source: string;
    soil_type: string;
    ph: number | null;
    clay_pct?: number | null;
    sand_pct?: number | null;
    live?: boolean;
    note?: string;
  };
};

export function getMarketTrends(crop: string, region: string) {
  const params = new URLSearchParams({ crop, region });
  return request<MarketTrend>(`/api/market-trends?${params}`);
}

export function getSellHoldAdvice(body: {
  crop: string;
  region: string;
  current_price?: number;
}) {
  return request<SellHoldAdvice>("/api/sell-hold-advice", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function postChatbot(message: string, context?: Record<string, string>) {
  return request<ChatbotReply>("/api/chatbot", {
    method: "POST",
    body: JSON.stringify({ message, context }),
  });
}

export function diagnoseCrop(file: File, location: string) {
  const fd = new FormData();
  fd.append("image", file);
  fd.append("location", location);
  return request<DiagnoseResult>("/api/diagnose-crop", {
    method: "POST",
    body: fd,
  });
}

export function getFieldContext(region: string) {
  const params = new URLSearchParams({ region });
  return request<FieldContext>(`/api/field-context?${params}`);
}

export type LiveCropRec = {
  id: string
  name: string
  nameHi: string
  icon: string
  suitability: number
  yieldRange: string
  waterReq: string
  profitIndex: string
  reason: string
  reasonHi: string
  mandi_price?: number | null
  mandi_trend?: string | null
}

export type CropRecResponse = {
  recommendations: LiveCropRec[]
  context: {
    location: { label: string; latitude: number; longitude: number }
    season: string
    season_source?: string
    soil: {
      detected_type: string
      ph: number | null
      clay_pct?: number | null
      sand_pct?: number | null
      live?: boolean
      source?: string
      effective_category?: string
    }
    weather: {
      rain_risk: string
      next_3_day_rainfall_mm?: number | null
      temp_max_c?: number | null
      moisture_level: string
      live?: boolean
      source?: string
    }
    mandi: { live: boolean; source: string; updated?: string | null }
  }
  live: boolean
  generated_at: string
}

export function getCropRecommendationsLive(body: {
  regionId: string
  region?: string
  season?: string
  soil?: string
  moisture?: string
}) {
  return request<CropRecResponse>("/api/crop-recommendations", {
    method: "POST",
    body: JSON.stringify(body),
  })
}

export function translateText(text: string, target_language: string) {
  return request<{ translated_text: string }>("/api/translate", {
    method: "POST",
    body: JSON.stringify({ text, target_language }),
  });
}

export type AuthRole = "buyer" | "seller";

export type AuthUser = {
  id: string;
  name: string;
  phone: string;
  role: AuthRole;
  verified: boolean;
  created_at?: string;
};

export type OtpPayload = {
  phone: string;
  purpose: string;
  delivered: boolean;
  warning?: string | null;
  dev_otp?: string;
  provider?: string | null;
};

export type AuthOtpResponse = {
  message: string;
  user: AuthUser;
  otp: OtpPayload;
};

export type AuthVerifyResponse = {
  message: string;
  token: string;
  user: AuthUser;
};

export function registerUser(body: { name: string; phone: string; role: AuthRole }) {
  return request<AuthOtpResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function loginUser(body: { phone: string }) {
  return request<AuthOtpResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function verifyOtp(body: { phone: string; otp: string }) {
  return request<AuthVerifyResponse>("/api/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function resendOtp(body: { phone: string }) {
  return request<{ message: string; otp: OtpPayload }>("/api/auth/resend-otp", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function getMe(token: string) {
  return request<{ user: AuthUser }>("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export { API_BASE };
