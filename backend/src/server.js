import { app } from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

async function startServer() {
  await connectDb();

  app.listen(env.port, () => {
    logger.info(`Backend running on port ${env.port}`);
  });
}

startServer().catch((error) => {
  logger.error(error, "Failed to start backend");
  process.exit(1);
});

