import type { NewUser, User } from "../../models/user.js";
import { getDb } from "../../data/client.js";
import { isUniqueViolation } from "../../data/is-unique-violation.js";
import { users } from "../../data/tables/users.js";
import { EmailInUseError } from "../../errors/errors.js";
import { toUser } from "./to-user.js";

export function createUser(user: NewUser): User {
  try {
    return toUser(getDb().insert(users).values(user).returning().get());
  } catch (error) {
    // The email index is the only unique constraint a new user can violate.
    if (isUniqueViolation(error)) {
      throw new EmailInUseError();
    }
    throw error;
  }
}
