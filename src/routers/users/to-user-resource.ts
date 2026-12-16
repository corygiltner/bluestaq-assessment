import type { User } from "../../models/user.js";
import type { UserResource } from "../../resources/user.js";

export function toUserResource(user: User): UserResource {
  return {
    createdAt: user.createdAt.toISOString(),
    displayName: user.displayName,
    email: user.email,
    id: user.id,
    isAccountAdmin: user.isAccountAdmin,
    mustChangePassword: user.mustChangePassword,
  };
}
