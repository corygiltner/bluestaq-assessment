import { eq } from "drizzle-orm";
import type { UserCredentials } from "../../models/user/user-credentials.js";
import { getDb } from "../../data/client.js";
import { users } from "../../data/tables/users.js";

// The only service that returns a password hash. For login and change-password.
export function getUserCredentials(
  userId: string,
): undefined | UserCredentials {
  return getDb()
    .select({ passwordHash: users.passwordHash, userId: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .get();
}
