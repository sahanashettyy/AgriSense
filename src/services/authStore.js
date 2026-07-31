const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "../../data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

/** @type {Map<string, { otp: string, expiresAt: number, attempts: number, purpose: string }>} */
const otpStore = new Map();

/** @type {Map<string, { userId: string, expiresAt: number }>} */
const sessions = new Map();

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify({ users: [] }, null, 2));
  }
}

function readUsers() {
  ensureStore();
  try {
    const raw = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    return Array.isArray(raw.users) ? raw.users : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  ensureStore();
  fs.writeFileSync(USERS_FILE, JSON.stringify({ users }, null, 2));
}

function normalizePhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

function isValidPhone(phone) {
  return /^[6-9]\d{9}$/.test(phone);
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    role: user.role,
    verified: Boolean(user.verified),
    created_at: user.created_at,
  };
}

function findByPhone(phone) {
  const p = normalizePhone(phone);
  return readUsers().find((u) => u.phone === p) || null;
}

function createUser({ name, phone, role }) {
  const users = readUsers();
  const existing = users.find((u) => u.phone === phone);
  if (existing) {
    existing.name = name || existing.name;
    existing.role = role || existing.role;
    writeUsers(users);
    return existing;
  }
  const user = {
    id: crypto.randomUUID(),
    name: String(name || "").trim() || "Farmer",
    phone,
    role: role === "buyer" ? "buyer" : "seller",
    verified: false,
    created_at: new Date().toISOString(),
  };
  users.push(user);
  writeUsers(users);
  return user;
}

function markVerified(phone) {
  const users = readUsers();
  const idx = users.findIndex((u) => u.phone === phone);
  if (idx < 0) return null;
  users[idx].verified = true;
  writeUsers(users);
  return users[idx];
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, {
    userId,
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });
  return token;
}

function getUserByToken(token) {
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  const user = readUsers().find((u) => u.id === session.userId);
  return user || null;
}

function saveOtp(phone, purpose, extra = {}) {
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(phone, {
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000,
    attempts: 0,
    purpose,
    sessionInfo: extra.sessionInfo || null,
    provider: extra.provider || null,
  });
  return otp;
}

function updateOtpSession(phone, extra = {}) {
  const entry = otpStore.get(phone);
  if (!entry) return null;
  otpStore.set(phone, {
    ...entry,
    sessionInfo: extra.sessionInfo || entry.sessionInfo || null,
    provider: extra.provider || entry.provider || null,
  });
  return entry.otp;
}

async function verifyOtpCode(phone, code) {
  const entry = otpStore.get(phone);
  if (!entry) return { ok: false, message: "No OTP requested for this number. Request a new one." };
  if (entry.expiresAt < Date.now()) {
    otpStore.delete(phone);
    return { ok: false, message: "OTP expired. Request a new one." };
  }
  entry.attempts += 1;
  if (entry.attempts > 5) {
    otpStore.delete(phone);
    return { ok: false, message: "Too many attempts. Request a new OTP." };
  }

  if (entry.sessionInfo && entry.provider === "firebase") {
    const { verifyFirebaseOtp } = require("./otpService");
    const fbCheck = await verifyFirebaseOtp(entry.sessionInfo, code);
    if (fbCheck.ok) {
      otpStore.delete(phone);
      return { ok: true, firebase: fbCheck };
    }
  }

  if (String(code).trim() === entry.otp) {
    otpStore.delete(phone);
    return { ok: true };
  }

  return { ok: false, message: "Invalid OTP. Try again." };
}

module.exports = {
  normalizePhone,
  isValidPhone,
  publicUser,
  findByPhone,
  createUser,
  markVerified,
  createSession,
  getUserByToken,
  saveOtp,
  updateOtpSession,
  verifyOtpCode,
};
