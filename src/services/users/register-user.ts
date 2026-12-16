import type { User } from "../../models/user.js";
import { ForbiddenError } from "../../errors/errors.js";
import { hashPassword } from "../auth/hash-password.js";
import { createUser } from "./create-user.js";

export interface Registration {
  displayName: string;
  email: string;
  temporaryPassword: string;
}

export async function registerUser(
  caller: User,
  { displayName, email, temporaryPassword }: Registration,
): Promise<User> {
  if (!caller.isAccountAdmin) {
    throw new ForbiddenError("Only the account admin can create users.");
  }
  return createUser({
    displayName,
    email,
    mustChangePassword: true,
    passwordHash: await hashPassword(temporaryPassword),
  });
}
