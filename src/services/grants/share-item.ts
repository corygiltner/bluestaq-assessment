import { and, eq } from "drizzle-orm";
import type { AccessLevel } from "../../models/access/access-level.js";
import type { NewGrantee } from "../../models/grant/new-grantee.js";
import type { SharedItem } from "../../models/grant/shared-item.js";
import { getDb } from "../../data/client.js";
import { grants } from "../../data/tables/grants.js";
import { requireItemAccess } from "../items/require-item-access.js";
import { getGrant } from "./get-grant.js";
import { resolveGrantee } from "./resolve-grantee.js";

// Sharing again with the same user or team replaces the level.
export function shareItem(
  callerId: string,
  itemId: string,
  newGrantee: NewGrantee,
  level: AccessLevel,
): SharedItem {
  return getDb().transaction(
    () => {
      const { teamId } = requireItemAccess(callerId, itemId, "admin");
      const grantee = resolveGrantee(teamId, newGrantee);
      const replaced = getDb()
        .update(grants)
        .set({ level })
        .where(
          and(
            eq(grants.itemId, itemId),
            "teamId" in grantee
              ? eq(grants.teamId, grantee.teamId)
              : eq(grants.userId, grantee.userId),
          ),
        )
        .returning({ id: grants.id })
        .get() as undefined | { id: string };
      const { id } =
        replaced ??
        getDb()
          .insert(grants)
          .values({ ...grantee, itemId, level })
          .returning({ id: grants.id })
          .get();
      return { grant: getGrant(itemId, id), isNew: !replaced };
    },
    { behavior: "immediate" },
  );
}
