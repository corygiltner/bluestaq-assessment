import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "../../data/client.js";
import { items } from "../../data/tables/items.js";
import { subtreeIds } from "./subtree-ids.js";

// True for the root itself and for anything beneath it.
export function isInSubtree(itemId: string, rootId: string): boolean {
  const found = getDb()
    .select({ id: items.id })
    .from(items)
    .where(and(eq(items.id, itemId), inArray(items.id, subtreeIds(rootId))))
    .get();
  return found !== undefined;
}
