import { eq } from "drizzle-orm";
import { getDb } from "../../data/client.js";
import { items } from "../../data/tables/items.js";

// Where an item's content is stored. Only the content services need this, so
// it is not part of the Item model.
export function getContentKey(itemId: string): null | string {
  const row = getDb()
    .select({ contentKey: items.contentKey })
    .from(items)
    .where(eq(items.id, itemId))
    .get();
  return row?.contentKey ?? null;
}
