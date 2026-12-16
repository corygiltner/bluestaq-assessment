import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { randomUUIDv7 } from "node:crypto";

export const teams = sqliteTable("teams", {
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUIDv7()),
  name: text("name").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
});

export type TeamEntity = typeof teams.$inferSelect;
