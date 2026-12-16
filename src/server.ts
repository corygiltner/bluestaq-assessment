import { createApp } from "./app.js";
import { getDb } from "./data/client.js";
import { runMigrations } from "./data/migrate.js";

const port = Number(process.env.PORT ?? 3000);

// In production a deployment step runs `npm run db:migrate` instead.
if (process.env.NODE_ENV !== "production") {
  runMigrations(getDb());
}

createApp().listen(port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Notes service listening on port ${port}`);
});
