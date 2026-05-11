import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

export async function sendSmsOtp(phone, otp) {
  if (env.otpProvider === "mock") {
    logger.info({ phone, otp }, "Mock OTP generated");
    return true;
  }

  throw new Error("SMS provider is not configured");
}

