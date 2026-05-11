import { logger } from "../config/logger.js";

export function errorMiddleware(error, req, res, next) {
  logger.error(error);
  res.status(error.status || 500).json({
    error: error.message || "Something went wrong",
    code: error.code || ""
  });
}

