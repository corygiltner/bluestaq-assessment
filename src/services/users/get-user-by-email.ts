import { sql } from "drizzle-orm";
import type { User } from "../../models/user/user.js";
import { getDb } from "../../data/client.js";
import { users } from "../../data/tables/users.js";
import { toUser } from "./to-user.js";

export function getUserByEmail(email: string): undefined | User {
  const entity = getDb()
    .select()
    .from(users)
    .where(sql`lower(${users.email}) = lower(${email})`)
    .get();
  return entity && toUser(entity);
}
