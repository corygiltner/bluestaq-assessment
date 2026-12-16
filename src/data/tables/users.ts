import { sql } from "drizzle-orm";
import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { randomUUIDv7 } from "node:crypto";

export const users = sqliteTable(
  "users",
  {
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    displayName: text("display_name").notNull(),
    email: text("email").notNull(),
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUIDv7()),
    isAccountAdmin: integer("is_account_admin", { mode: "boolean" })
      .notNull()
      .default(false),
    mustChangePassword: integer("must_change_password", {
      mode: "boolean",
    }).notNull(),
    passwordHash: text("password_hash").notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    // Emails keep the case they were entered in but are unique regardless of it.
    uniqueIndex("users_email_lower_unique").on(sql`lower(${table.email})`),
  ],
);

// Only services use the entity; everything else uses the models.
export type UserEntity = typeof users.$inferSelect;
