import { eq } from "drizzle-orm";
import { getDb } from "../../data/client.js";
import { users } from "../../data/tables/users.js";
import { hashPassword } from "../auth/hash-password.js";
import { createUser } from "./create-user.js";

// Does nothing once an account admin exists, so the credentials can then be
// removed from the environment.
export async function seedAccountAdmin(
  email: string | undefined,
  password: string | undefined,
): Promise<void> {
  const existing = getDb()
    .select({ id: users.id })
    .from(users)
    .where(eq(users.isAccountAdmin, true))
    .get();
  if (existing) {
    return;
  }
  if (!email || !password) {
    throw new Error(
      "There is no account admin yet. Set ACCOUNT_ADMIN_EMAIL and ACCOUNT_ADMIN_PASSWORD.",
    );
  }
  createUser({
    displayName: "Account admin",
    email,
    isAccountAdmin: true,
    mustChangePassword: false,
    passwordHash: await hashPassword(password),
  });
}
