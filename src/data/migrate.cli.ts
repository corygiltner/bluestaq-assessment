import { getDb } from "./client.js";
import { runMigrations } from "./migrate.js";

// Run by `npm run db:migrate`, for example as a deployment step.
runMigrations(getDb());
console.log("Migrations applied");
