import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri: process.env.MONGODB_URI || "mongodb://localhost:27017/voxabuddy",
  jwtSecret: process.env.JWT_SECRET || "change_me",
  otpExpirySeconds: Number(process.env.OTP_EXPIRY || 300),
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
  otpProvider: process.env.OTP_PROVIDER || "mock",
  testOtp: process.env.TEST_OTP || "",
  testPhone: process.env.TEST_PHONE || "",
  freeDailyStoryLimit: Number(process.env.FREE_DAILY_STORY_LIMIT || 5),
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || ""
};
