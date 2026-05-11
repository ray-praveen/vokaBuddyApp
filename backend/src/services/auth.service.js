import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { User } from "../models/user.model.js";
import { createOtp, isOtpExpired } from "./otp.service.js";

const mockUsers = new Map();

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function toAuthUser(user) {
  return {
    id: user.id,
    phone: user.phone,
    childName: user.childName,
    preferredMode: user.preferredMode
  };
}

export async function sendOtp(phone) {
  const { otp, otpExpiry } = await createOtp(phone);
  const phoneKey = normalizePhone(phone);

  if (!isDbConnected()) {
    if (env.otpProvider !== "mock") {
      const error = new Error("Database is not connected");
      error.status = 503;
      throw error;
    }

    const existingUser = mockUsers.get(phoneKey);
    mockUsers.set(phoneKey, {
      phone,
      childName: existingUser?.childName || "",
      preferredMode: existingUser?.preferredMode || "story",
      otp,
      otpExpiry
    });

    return {
      success: true,
      message: "OTP sent (mock mode)",
      otp
    };
  }

  const user = await User.findOne({ phone });

  if (user) {
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();
  } else {
    await User.create({ phone, otp, otpExpiry });
  }

  return { success: true, message: "OTP sent" };
}

export async function verifyOtp({ phone, otp, childName }) {
  const phoneKey = normalizePhone(phone);

  if (!isDbConnected()) {
    if (env.otpProvider !== "mock") {
      const error = new Error("Database is not connected");
      error.status = 503;
      throw error;
    }

    const user = mockUsers.get(phoneKey);
    if (!user) {
      const error = new Error("User not found. Please resend OTP and try again.");
      error.status = 404;
      throw error;
    }

    if (user.otp !== otp) {
      const error = new Error("Invalid OTP");
      error.status = 400;
      throw error;
    }

    if (isOtpExpired(user.otpExpiry)) {
      const error = new Error("OTP expired");
      error.status = 400;
      throw error;
    }

    if (childName?.trim()) {
      user.childName = childName.trim();
    }

    user.otp = null;
    user.otpExpiry = null;
    mockUsers.set(phoneKey, user);

    const token = jwt.sign({ id: `mock-${phone}`, phone }, env.jwtSecret, { expiresIn: "7d" });
    return {
      token,
      user: {
        id: `mock-${phone}`,
        phone: user.phone,
        childName: user.childName,
        preferredMode: user.preferredMode
      }
    };
  }

  const user = await User.findOne({ phone });

  if (!user) {
    const error = new Error("User not found");
    error.status = 404;
    throw error;
  }

  if (user.otp !== otp) {
    const error = new Error("Invalid OTP");
    error.status = 400;
    throw error;
  }

  if (isOtpExpired(user.otpExpiry)) {
    const error = new Error("OTP expired");
    error.status = 400;
    throw error;
  }

  if (childName?.trim()) {
    user.childName = childName.trim();
  }

  user.otp = null;
  user.otpExpiry = null;
  await user.save();

  const token = jwt.sign({ id: user.id, phone }, env.jwtSecret, { expiresIn: "7d" });
  return { token, user: toAuthUser(user) };
}
