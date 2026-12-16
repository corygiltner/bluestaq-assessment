import { randomUUID } from "node:crypto";
import type { User } from "../../models/user/user.js";
import { InvalidCredentialsError } from "../../errors/invalid-credentials-error.js";
import { getUserByEmail } from "../users/get-user-by-email.js";
import { getUserCredentials } from "../users/get-user-credentials.js";
import { hashPassword } from "./hash-password.js";
import { verifyPassword } from "./verify-password.js";

// Checked when the email is unknown, so that the response takes as long as it
// does for a wrong password and does not reveal which emails have an account.
const unknownUserHash = await hashPassword(randomUUID());

export async function checkCredentials(
  email: string,
  password: string,
): Promise<User> {
  const user = getUserByEmail(email);
  const credentials = user && getUserCredentials(user.id);
  const matches = await verifyPassword(
    password,
    credentials?.passwordHash ?? unknownUserHash,
  );
  if (!user || !matches) {
    throw new InvalidCredentialsError();
  }
  return user;
}
