import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";
import { randomUUIDv7 } from "node:crypto";
import { items } from "./items.js";
import { teams } from "./teams.js";
import { users } from "./users.js";

export const grants = sqliteTable(
  "grants",
  {
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUIDv7()),
    itemId: text("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    level: text("level", { enum: ["read", "comment", "edit"] }).notNull(),
    teamId: text("team_id").references(() => teams.id, { onDelete: "cascade" }),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
    userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [
    // One grant for each user or team on an item. Nulls never clash.
    unique("grants_item_id_user_id").on(table.itemId, table.userId),
    unique("grants_item_id_team_id").on(table.itemId, table.teamId),
    // These serve "shared with me".
    index("grants_user_id").on(table.userId),
    index("grants_team_id").on(table.teamId),
    check("grants_level", sql`${table.level} in ('read', 'comment', 'edit')`),
    check(
      "grants_grantee",
      sql`(${table.userId} is null) <> (${table.teamId} is null)`,
    ),
  ],
);
