import { z } from "zod";

export const updateUserSchema = z.object({
  body: z.object({
    childName: z.string().min(1).max(40).optional(),
    preferredMode: z.enum(["bedtime", "story", "study"]).optional()
  })
});

