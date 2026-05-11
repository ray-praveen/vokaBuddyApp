import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "./logger.js";

let dbAvailable = false;

export function isDbAvailable() {
  return dbAvailable && mongoose.connection.readyState === 1;
}

export async function connectDb() {
  if (env.nodeEnv === "test") {
    dbAvailable = false;
    return;
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000
    });
    dbAvailable = true;
    logger.info("MongoDB connected");
  } catch (error) {
    dbAvailable = false;
    logger.warn("MongoDB connection failed. Running without database for local scaffold.");
    logger.warn(error.message);
  }
}

