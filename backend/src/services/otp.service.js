import { env } from "../config/env.js";
import { sendSmsOtp } from "../integrations/sms.provider.js";
import { generateOtp } from "../utils/generateOtp.js";

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function shouldUseFixedTestOtp(phone) {
  if (env.nodeEnv === "production") {
    return false;
  }

  if (env.otpProvider !== "mock" || !env.testOtp || !env.testPhone) {
    return false;
  }

  return normalizePhone(phone) === normalizePhone(env.testPhone);
}

export async function createOtp(phone) {
  const otp = shouldUseFixedTestOtp(phone) ? env.testOtp : generateOtp();
  await sendSmsOtp(phone, otp);
  return {
    otp,
    otpExpiry: new Date(Date.now() + env.otpExpirySeconds * 1000)
  };
}

export function isOtpExpired(otpExpiry) {
  return !otpExpiry || otpExpiry < new Date();
}
