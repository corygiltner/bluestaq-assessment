import type { UserEntity } from "../../data/tables/users.js";
import type { User } from "../../models/user/user.js";

// Fields are listed one by one so a new column is not exposed by accident.
export function toUser(entity: UserEntity): User {
  return {
    createdAt: entity.createdAt,
    displayName: entity.displayName,
    email: entity.email,
    id: entity.id,
    isAccountAdmin: entity.isAccountAdmin,
    mustChangePassword: entity.mustChangePassword,
    updatedAt: entity.updatedAt,
  };
}
