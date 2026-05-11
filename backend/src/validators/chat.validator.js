import { z } from "zod";

export const chatSchema = z.object({
  body: z.object({
    message: z.string().min(1).max(500),
    mode: z.enum(["bedtime", "story", "study"]).default("story"),
    childName: z.string().max(40).optional(),
    sessionId: z.string().max(120).optional()
  })
});

export const transcribeSchema = z.object({
  body: z.object({}).passthrough()
});

