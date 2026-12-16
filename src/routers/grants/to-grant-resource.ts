import type { Grant } from "../../models/grant/grant.js";
import type { Grantee } from "../../models/grant/grantee.js";
import type { GrantResource } from "../../resources/grant/grant.js";
import type { GranteeResource } from "../../resources/grant/grantee.js";

export function toGrantResource(grant: Grant): GrantResource {
  return {
    createdAt: grant.createdAt.toISOString(),
    grantee: toGranteeResource(grant.grantee),
    id: grant.id,
    itemId: grant.itemId,
    level: grant.level,
    updatedAt: grant.updatedAt.toISOString(),
  };
}

function toGranteeResource(grantee: Grantee): GranteeResource {
  return grantee.type === "user"
    ? {
        displayName: grantee.displayName,
        email: grantee.email,
        type: "user",
        userId: grantee.userId,
      }
    : { name: grantee.name, teamId: grantee.teamId, type: "team" };
}
