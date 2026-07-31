const { success, fail } = require("../utils/response");
const { sendOtpSms } = require("../services/otpService");
const {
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
} = require("../services/authStore");

async function dispatchOtp(phone, purpose) {
  const otp = saveOtp(phone, purpose);
  let sms = null;
  let delivered = false;
  let warning = null;

  try {
    sms = await sendOtpSms(phone, otp);
    delivered = true;
    if (sms?.sessionInfo) {
      updateOtpSession(phone, { sessionInfo: sms.sessionInfo, provider: sms.provider });
    }
  } catch (err) {
    warning = err.message || "SMS send failed";
    console.warn(`[otp] SMS send failed for ${phone}:`, warning);
    console.log(`[otp] OTP for ${phone}: ${otp}`);
  }

  console.log(`[otp] OTP for ${phone}: ${otp} (shown directly in UI)`);

  return {
    phone,
    purpose,
    delivered,
    warning: delivered ? null : warning,
    dev_otp: otp,
    provider: sms?.provider || null,
  };
}

async function register(req, res) {
  try {
    const name = String(req.body?.name || "").trim();
    const role = req.body?.role === "buyer" ? "buyer" : "seller";
    const phone = normalizePhone(req.body?.phone);

    if (!name || name.length < 2) {
      return fail(res, "Please enter your full name.", 400);
    }
    if (!isValidPhone(phone)) {
      return fail(res, "Enter a valid 10-digit Indian mobile number.", 400);
    }

    const existing = findByPhone(phone);
    if (existing?.verified) {
      return fail(res, "This number is already registered. Please log in.", 409);
    }

    const user = createUser({ name, phone, role });
    const otpResult = await dispatchOtp(phone, "register");

    return success(res, {
      message: otpResult.delivered
        ? "OTP sent to your mobile number and displayed below."
        : "SMS not delivered. Use the OTP code displayed below.",
      user: publicUser(user),
      otp: otpResult,
    });
  } catch (err) {
    return fail(res, err.message || "Registration failed", 500);
  }
}

async function login(req, res) {
  try {
    const phone = normalizePhone(req.body?.phone);
    if (!isValidPhone(phone)) {
      return fail(res, "Enter a valid 10-digit Indian mobile number.", 400);
    }

    const user = findByPhone(phone);
    if (!user) {
      return fail(res, "No account found. Please register first.", 404);
    }

    const otpResult = await dispatchOtp(phone, "login");
    return success(res, {
      message: otpResult.delivered
        ? "OTP sent to your mobile number and displayed below."
        : "SMS not delivered. Use the OTP code displayed below.",
      user: publicUser(user),
      otp: otpResult,
    });
  } catch (err) {
    return fail(res, err.message || "Login failed", 500);
  }
}

async function verifyOtp(req, res) {
  try {
    const phone = normalizePhone(req.body?.phone);
    const otp = String(req.body?.otp || "").trim();

    if (!isValidPhone(phone)) {
      return fail(res, "Enter a valid 10-digit Indian mobile number.", 400);
    }
    if (!/^\d{4,8}$/.test(otp)) {
      return fail(res, "Enter the OTP you received.", 400);
    }

    const check = await verifyOtpCode(phone, otp);
    if (!check.ok) return fail(res, check.message, 400);

    let user = findByPhone(phone);
    if (!user) return fail(res, "User not found.", 404);

    user = markVerified(phone) || user;
    const token = createSession(user.id);

    return success(res, {
      message: "Verified successfully. You are logged in.",
      token,
      user: publicUser(user),
    });
  } catch (err) {
    return fail(res, err.message || "OTP verification failed", 500);
  }
}

async function resendOtp(req, res) {
  try {
    const phone = normalizePhone(req.body?.phone);
    if (!isValidPhone(phone)) {
      return fail(res, "Enter a valid 10-digit Indian mobile number.", 400);
    }
    const user = findByPhone(phone);
    if (!user) return fail(res, "No account found for this number.", 404);

    const otpResult = await dispatchOtp(phone, user.verified ? "login" : "register");
    return success(res, {
      message: otpResult.delivered ? "New OTP sent and displayed below." : "New OTP generated and displayed below.",
      otp: otpResult,
    });
  } catch (err) {
    return fail(res, err.message || "Resend failed", 500);
  }
}

async function me(req, res) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const user = getUserByToken(token);
  if (!user) return fail(res, "Not authenticated.", 401);
  return success(res, { user: publicUser(user) });
}

module.exports = { register, login, verifyOtp, resendOtp, me };
