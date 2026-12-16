import type { User } from "../../models/user/user.js";
import type { UserResource } from "../../resources/user/user.js";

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
