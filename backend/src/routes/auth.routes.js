import { Router } from "express";
import { sendOtp, verifyOtp } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { sendOtpSchema, verifyOtpSchema } from "../validators/auth.validator.js";

export const authRoutes = Router();

authRoutes.post("/send-otp", validate(sendOtpSchema), sendOtp);
authRoutes.post("/verify-otp", validate(verifyOtpSchema), verifyOtp);

