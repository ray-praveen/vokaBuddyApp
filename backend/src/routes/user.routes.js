import { Router } from "express";
import { getProfile, getSubscription, updateProfile } from "../controllers/user.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { updateUserSchema } from "../validators/user.validator.js";

export const userRoutes = Router();

userRoutes.get("/profile", authMiddleware, getProfile);
userRoutes.get("/subscription", authMiddleware, getSubscription);
userRoutes.put("/profile", authMiddleware, validate(updateUserSchema), updateProfile);

