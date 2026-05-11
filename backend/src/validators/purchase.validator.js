import { z } from "zod";

export const createOrderSchema = z.object({
  body: z.object({
    plan: z.enum(["monthly"]).default("monthly"),
    method: z.enum(["upi", "card", "netbanking"]).default("upi")
  })
});

export const verifyPurchaseSchema = z.object({
  body: z.object({
    receipt: z.string().min(3),
    plan: z.enum(["monthly"]).default("monthly")
  })
});
