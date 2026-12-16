import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { fileURLToPath } from "node:url";
import type { Db } from "./client.js";

// tsc does not copy SQL files, so both src/ and dist/ read them from src/.
const migrationsFolder = fileURLToPath(
  new URL("../../src/data/migrations", import.meta.url),
);

export function runMigrations(db: Db): void {
  migrate(db, { migrationsFolder });
}
