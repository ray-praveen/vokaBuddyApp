import { z } from "zod";

export const sendOtpSchema = z.object({
  body: z.object({
    phone: z.string().regex(/^\+[1-9]\d{7,14}$/, "Phone must be in international format")
  })
});

export const verifyOtpSchema = z.object({
  body: z.object({
    phone: z.string().regex(/^\+[1-9]\d{7,14}$/, "Phone must be in international format"),
    otp: z.string().length(6),
    childName: z.string().trim().min(1).max(80).optional()
  })
});
