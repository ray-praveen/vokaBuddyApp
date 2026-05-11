import { Router } from "express";
import { getModes } from "../controllers/mode.controller.js";

export const modeRoutes = Router();

modeRoutes.get("/", getModes);

