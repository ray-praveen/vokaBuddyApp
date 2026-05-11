import { Router } from "express";
import multer from "multer";
import { chat, transcribe } from "../controllers/chat.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { chatSchema, transcribeSchema } from "../validators/chat.validator.js";

export const chatRoutes = Router();
const upload = multer({
  limits: {
    fileSize: 8 * 1024 * 1024
  },
  storage: multer.memoryStorage()
});

chatRoutes.post("/", authMiddleware, validate(chatSchema), chat);
chatRoutes.post("/transcribe", authMiddleware, upload.single("audio"), validate(transcribeSchema), transcribe);

