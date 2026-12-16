import { and, eq } from "drizzle-orm";
import type { AccessLevel } from "../../models/access/access-level.js";
import type { Grant } from "../../models/grant/grant.js";
import { getDb } from "../../data/client.js";
import { grants } from "../../data/tables/grants.js";
import { requireItemAccess } from "../items/require-item-access.js";
import { getGrant } from "./get-grant.js";

export function changeGrantLevel(
  callerId: string,
  itemId: string,
  grantId: string,
  level: AccessLevel,
): Grant {
  requireItemAccess(callerId, itemId, "admin");
  getDb()
    .update(grants)
    .set({ level })
    .where(and(eq(grants.id, grantId), eq(grants.itemId, itemId)))
    .run();
  return getGrant(itemId, grantId);
}
