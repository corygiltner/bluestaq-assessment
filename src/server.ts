import { createApp } from "./app.js";
import { getConfig } from "./config.js";
import { getDb } from "./data/client.js";
import { runMigrations } from "./data/migrate.js";
import { seedAccountAdmin } from "./services/users/seed-account-admin.js";

const config = getConfig();

// In production a deployment step runs `npm run db:migrate` instead.
if (process.env.NODE_ENV !== "production") {
  runMigrations(getDb());
}

await seedAccountAdmin(
  config.ACCOUNT_ADMIN_EMAIL,
  config.ACCOUNT_ADMIN_PASSWORD,
);

createApp().listen(config.PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Notes service listening on port ${config.PORT}`);
});
