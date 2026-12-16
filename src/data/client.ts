import Database from "better-sqlite3";
import {
  type BetterSQLite3Database,
  drizzle,
} from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

export type Db = BetterSQLite3Database;

let sharedDb: Db | undefined;

export function openDb(path: string): Db {
  const client = new Database(path);
  client.pragma("foreign_keys = ON");
  return drizzle({ client });
}

// Opened on first use, so importing a query module does not touch the disk.
// Query functions call this each time, which lets tests mock it.
export function getDb(): Db {
  if (!sharedDb) {
    const path = process.env.DATABASE_PATH ?? "data/notes.db";
    mkdirSync(dirname(path), { recursive: true });
    sharedDb = openDb(path);
  }
  return sharedDb;
}
