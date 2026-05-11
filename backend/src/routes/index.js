import { Router } from "express";
import { authRoutes } from "./auth.routes.js";
import { chatRoutes } from "./chat.routes.js";
import { modeRoutes } from "./mode.routes.js";
import { purchaseRoutes } from "./purchase.routes.js";
import { userRoutes } from "./user.routes.js";

export const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/user", userRoutes);
apiRoutes.use("/chat", chatRoutes);
apiRoutes.use("/modes", modeRoutes);
apiRoutes.use("/purchase", purchaseRoutes);

