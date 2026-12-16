import { inArray } from "drizzle-orm";
import { getDb } from "../../data/client.js";
import { deleteContent } from "../../data/content/delete-content.js";
import { items } from "../../data/tables/items.js";
import { getItem } from "./get-item.js";
import { subtreeIds } from "./subtree-ids.js";

// The rows go first, so a failure never leaves an item without its content.
export async function deleteItem(
  callerId: string,
  itemId: string,
): Promise<void> {
  getItem(callerId, itemId);
  const deleted = getDb()
    .delete(items)
    .where(inArray(items.id, subtreeIds(itemId)))
    .returning({ contentKey: items.contentKey })
    .all();
  for (const { contentKey } of deleted) {
    if (contentKey !== null) {
      await deleteContent(contentKey);
    }
  }
}
