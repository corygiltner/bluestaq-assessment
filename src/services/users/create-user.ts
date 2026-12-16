import type { NewUser } from "../../models/user/new-user.js";
import type { User } from "../../models/user/user.js";
import { getDb } from "../../data/client.js";
import { isUniqueViolation } from "../../data/is-unique-violation.js";
import { users } from "../../data/tables/users.js";
import { EmailInUseError } from "../../errors/email-in-use-error.js";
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
