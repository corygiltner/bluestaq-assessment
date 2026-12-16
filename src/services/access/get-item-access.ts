import { and, inArray } from "drizzle-orm";
import type { Scope } from "../../models/access/scope.js";
import type { Item } from "../../models/item/item.js";
import { getDb } from "../../data/client.js";
import { grants } from "../../data/tables/grants.js";
import { getTeamRole } from "../teams/get-team-role.js";
import { getAncestorIds } from "./get-ancestor-ids.js";
import { grantedTo } from "./granted-to.js";
import { levelPermissions, teamRolePermissions } from "./role-permissions.js";

// The item's path and the scopes the user holds on it or above it. Both are
// built on every call, so a revoked grant or a move counts straight away.
export function getItemAccess(
  userId: string,
  item: Item,
): { path: string; scopes: Scope[] } {
  const root = `teams/${item.teamId}/items`;
  const ids = getAncestorIds(item.id);
  const path = [root, ...ids].join("/");
  const scopes: Scope[] = [];

  const role = getTeamRole(item.teamId, userId);
  if (role) {
    scopes.push({ path: root, permissions: teamRolePermissions[role] });
    // An author who is outside the team cannot share what they created.
    if (item.createdBy === userId) {
      scopes.push({ path, permissions: ["admin"] });
    }
  }

  const held = getDb()
    .select({ itemId: grants.itemId, level: grants.level })
    .from(grants)
    .where(and(inArray(grants.itemId, ids), grantedTo(userId)))
    .all();
  for (const { itemId, level } of held) {
    const above = ids.slice(0, ids.indexOf(itemId) + 1);
    scopes.push({
      path: [root, ...above].join("/"),
      permissions: levelPermissions[level],
    });
  }
  return { path, scopes };
}
