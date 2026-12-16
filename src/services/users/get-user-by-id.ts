import { eq } from "drizzle-orm";
import type { User } from "../../models/user/user.js";
import { getDb } from "../../data/client.js";
import { users } from "../../data/tables/users.js";
import { toUser } from "./to-user.js";

export function getUserById(id: string): undefined | User {
  const entity = getDb().select().from(users).where(eq(users.id, id)).get();
  return entity && toUser(entity);
}
