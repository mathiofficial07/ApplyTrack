import "dotenv/config";
import { createApp } from "./app.js";
import { validateAuthConfig } from "./config/auth.js";
import { connectDatabase } from "./config/db.js";

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  validateAuthConfig();
  await connectDatabase();
  const app = createApp();

  app.listen(port, () => {
    console.log(`ApplyTrack API listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start ApplyTrack API:", error.message);
  process.exit(1);
});
