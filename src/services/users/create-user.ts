import type { NewUser, User } from "../../models/user.js";
import { getDb } from "../../data/client.js";
import { users } from "../../data/tables/users.js";
import { toUser } from "./to-user.js";

export function createUser(user: NewUser): User {
  return toUser(getDb().insert(users).values(user).returning().get());
}
