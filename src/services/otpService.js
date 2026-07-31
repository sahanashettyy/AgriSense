/**
 * OTP Service supporting:
 * 1. Firebase Phone Auth (Identity Toolkit REST API) — 10,000 free SMS/month
 * 2. Fast2SMS (OTP & Quick SMS routes)
 * 3. DEV OTP Fallback
 */

async function sendFirebaseVerificationCode(phone10) {
  const apiKey = process.env.FIREBASE_API_KEY?.trim();
  if (!apiKey || apiKey.includes("YOUR_")) {
    return { ok: false, error: "FIREBASE_API_KEY missing in .env" };
  }

  const url = `https://identitytoolkit.googleapis.com/v1/accounts:sendVerificationCode?key=${apiKey}`;
  const phoneNumber = phone10.startsWith("+") ? phone10 : `+91${phone10}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phoneNumber }),
    });
    const data = await res.json();

    if (res.ok && data.sessionInfo) {
      return {
        ok: true,
        provider: "firebase",
        sessionInfo: data.sessionInfo,
        raw: data,
      };
    }
    const errMsg = data.error?.message || "Firebase send verification failed";
    return { ok: false, error: errMsg, raw: data };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

async function verifyFirebaseOtp(sessionInfo, code) {
  const apiKey = process.env.FIREBASE_API_KEY?.trim();
  if (!apiKey || apiKey.includes("YOUR_")) {
    return { ok: false, message: "FIREBASE_API_KEY missing in .env" };
  }

  const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPhoneNumber?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionInfo,
        code: String(code).trim(),
      }),
    });
    const data = await res.json();

    if (res.ok && data.idToken) {
      return { ok: true, idToken: data.idToken, phoneNumber: data.phoneNumber };
    }
    const errMsg = data.error?.message || "Invalid OTP code";
    return { ok: false, message: errMsg };
  } catch (err) {
    return { ok: false, message: err.message };
  }
}

async function callFast2Sms(apiKey, params) {
  const url = new URL("https://www.fast2sms.com/dev/bulkV2");
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v));
  }
  url.searchParams.set("authorization", apiKey);

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      authorization: apiKey,
      "cache-control": "no-cache",
    },
  });

  let body;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  return { res, body };
}

function extractError(body, status) {
  if (!body) return `Fast2SMS error (${status})`;
  if (typeof body.message === "string") return body.message;
  if (Array.isArray(body.message)) return body.message.join(", ");
  return JSON.stringify(body.message || body);
}

async function sendOtpSms(phone10, otp) {
  // 1) Try Firebase Phone Auth REST API if key is present
  const firebaseKey = process.env.FIREBASE_API_KEY?.trim();
  if (firebaseKey && !firebaseKey.includes("YOUR_")) {
    const fbAttempt = await sendFirebaseVerificationCode(phone10);
    if (fbAttempt.ok) {
      return {
        provider: "firebase",
        sessionInfo: fbAttempt.sessionInfo,
        raw: fbAttempt.raw,
      };
    }
    console.warn(`[otp] Firebase SMS failed (${fbAttempt.error}). Falling back to Fast2SMS...`);
  }

  // 2) Try Fast2SMS if key is present
  const apiKey = process.env.FAST2SMS_API_KEY?.trim();
  if (!apiKey || apiKey.includes("YOUR_")) {
    const err = new Error("No valid SMS gateway key (FIREBASE_API_KEY / FAST2SMS_API_KEY) in .env");
    err.code = "NO_KEY";
    throw err;
  }

  // Fast2SMS Dedicated OTP route
  const otpAttempt = await callFast2Sms(apiKey, {
    route: "otp",
    variables_values: String(otp),
    numbers: phone10,
    flash: "0",
  });

  if (otpAttempt.res.ok && otpAttempt.body?.return !== false) {
    return {
      provider: "fast2sms",
      route: "otp",
      request_id: otpAttempt.body?.request_id || null,
      raw: otpAttempt.body,
    };
  }

  const otpError = extractError(otpAttempt.body, otpAttempt.res.status);

  // Fast2SMS Quick SMS fallback
  const message = `Your AgriSense verification OTP is ${otp}. Valid for 10 minutes. Do not share.`;
  const quick = await callFast2Sms(apiKey, {
    route: "q",
    message,
    language: "english",
    numbers: phone10,
    flash: "0",
  });

  if (quick.res.ok && quick.body?.return !== false) {
    return {
      provider: "fast2sms",
      route: "q",
      request_id: quick.body?.request_id || null,
      raw: quick.body,
      note: `OTP route unavailable (${otpError}); sent via Quick SMS`,
    };
  }

  const quickError = extractError(quick.body, quick.res.status);
  const err = new Error(`${otpError} | Quick SMS: ${quickError}`);
  err.code = "SMS_FAILED";
  err.details = { otp: otpAttempt.body, quick: quick.body };
  throw err;
}

module.exports = {
  sendOtpSms,
  sendFirebaseVerificationCode,
  verifyFirebaseOtp,
};
