import { and, eq } from "drizzle-orm";
import { getDb } from "../../data/client.js";
import { items } from "../../data/tables/items.js";
import { UnknownParentError } from "../../errors/unknown-parent-error.js";

// An item of another team gets the same error as one that does not exist.
export function requireParent(teamId: string, parentId: string): void {
  const parent = getDb()
    .select({ id: items.id })
    .from(items)
    .where(and(eq(items.id, parentId), eq(items.teamId, teamId)))
    .get();
  if (!parent) {
    throw new UnknownParentError();
  }
}
