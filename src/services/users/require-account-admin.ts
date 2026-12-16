import type { User } from "../../models/user/user.js";
import { ForbiddenError } from "../../errors/forbidden-error.js";

export function requireAccountAdmin(caller: User): void {
  if (!caller.isAccountAdmin) {
    throw new ForbiddenError("Only the account admin can do this.");
  }
}
