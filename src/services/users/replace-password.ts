import { eq } from "drizzle-orm";
import type { User } from "../../models/user/user.js";
import { getDb } from "../../data/client.js";
import { users } from "../../data/tables/users.js";
import { toUser } from "./to-user.js";

// Choosing a new password also lifts the temporary-password restriction.
export function replacePassword(
  id: string,
  passwordHash: string,
): undefined | User {
  // Not .get(): its type wrongly says a row is always returned.
  const [entity] = getDb()
    .update(users)
    .set({ mustChangePassword: false, passwordHash })
    .where(eq(users.id, id))
    .returning()
    .all();
  return entity && toUser(entity);
}
