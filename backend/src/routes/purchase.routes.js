import { Router } from "express";
import { createOrder, verifyPurchase } from "../controllers/purchase.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createOrderSchema, verifyPurchaseSchema } from "../validators/purchase.validator.js";

export const purchaseRoutes = Router();

purchaseRoutes.post("/create-order", authMiddleware, validate(createOrderSchema), createOrder);
purchaseRoutes.post("/verify", authMiddleware, validate(verifyPurchaseSchema), verifyPurchase);
