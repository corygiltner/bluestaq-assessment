import type { AccessLevel } from "../../models/access/access-level.js";
import type { Permission } from "../../models/access/permission.js";
import type { TeamRole } from "../../models/team/team-role.js";

export const levelPermissions: Record<AccessLevel, readonly Permission[]> = {
  comment: ["read", "comment"],
  edit: ["read", "comment", "create", "update"],
  read: ["read"],
};

// What the owning team's members can do with its items.
export const teamRolePermissions: Record<TeamRole, readonly Permission[]> = {
  admin: ["admin"],
  member: [...levelPermissions.edit, "delete"],
};
