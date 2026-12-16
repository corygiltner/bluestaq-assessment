import { and, eq } from "drizzle-orm";
import { getDb } from "../../data/client.js";
import { grants } from "../../data/tables/grants.js";
import { GrantNotFoundError } from "../../errors/grant-not-found-error.js";
import { requireItemAccess } from "../items/require-item-access.js";

export function revokeGrant(
  callerId: string,
  itemId: string,
  grantId: string,
): void {
  requireItemAccess(callerId, itemId, "admin");
  const { changes } = getDb()
    .delete(grants)
    .where(and(eq(grants.id, grantId), eq(grants.itemId, itemId)))
    .run();
  if (changes === 0) {
    throw new GrantNotFoundError();
  }
}
