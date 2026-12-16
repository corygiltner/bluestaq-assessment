import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";
import { randomUUIDv7 } from "node:crypto";
import { teams } from "./teams.js";
import { users } from "./users.js";

export const items = sqliteTable(
  "items",
  {
    // Names the file in the content store. Every save gets a new one.
    contentKey: text("content_key"),
    contentSize: integer("content_size"),
    contentType: text("content_type"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    createdBy: text("created_by")
      .notNull()
      .references(() => users.id),
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUIDv7()),
    name: text("name").notNull(),
    parentId: text("parent_id"),
    teamId: text("team_id")
      .notNull()
      .references(() => teams.id),
    type: text("type", { enum: ["folder", "document"] }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    // Including the team means a parent can only be an item of the same team.
    // There is no cascade: SQLite stops one at 1000 levels, and the content
    // files have to be deleted too. See delete-item.ts.
    unique("items_id_team_id").on(table.id, table.teamId),
    foreignKey({
      columns: [table.parentId, table.teamId],
      foreignColumns: [table.id, table.teamId],
      name: "items_parent",
    }),
    // Serves both listings: the top of a team's tree and an item's children.
    index("items_parent_id_team_id_id").on(
      table.parentId,
      table.teamId,
      table.id,
    ),
    check("items_type", sql`${table.type} in ('folder', 'document')`),
    check(
      "items_content",
      sql`(${table.contentKey} is null) = (${table.contentType} is null) and (${table.contentKey} is null) = (${table.contentSize} is null) and (${table.type} = 'document' or ${table.contentKey} is null)`,
    ),
  ],
);

export type ItemEntity = typeof items.$inferSelect;
