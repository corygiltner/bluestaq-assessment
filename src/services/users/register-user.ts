import type { Registration } from "../../models/user/registration.js";
import type { User } from "../../models/user/user.js";
import { hashPassword } from "../auth/hash-password.js";
import { createUser } from "./create-user.js";
import { requireAccountAdmin } from "./require-account-admin.js";

export async function registerUser(
  caller: User,
  { displayName, email, temporaryPassword }: Registration,
): Promise<User> {
  requireAccountAdmin(caller);
  return createUser({
    displayName,
    email,
    mustChangePassword: true,
    passwordHash: await hashPassword(temporaryPassword),
  });
}
