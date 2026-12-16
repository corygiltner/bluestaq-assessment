import { eq } from "drizzle-orm";
import type { Item } from "../../models/item/item.js";
import { getDb } from "../../data/client.js";
import { deleteContent } from "../../data/content/delete-content.js";
import { writeContent } from "../../data/content/write-content.js";
import { items } from "../../data/tables/items.js";
import { getContentKey } from "./get-content-key.js";
import { getItem } from "./get-item.js";
import { requireDocument } from "./require-document.js";

// The new file is written before the database points at it, and the old one is
// deleted after. A failure at any step leaves the item with complete content.
export async function replaceItemContent(
  callerId: string,
  itemId: string,
  contentType: string,
  bytes: Buffer,
): Promise<Item> {
  requireDocument(callerId, itemId, "update");
  const contentKey = await writeContent(bytes);
  try {
    const saved = getDb().transaction(
      () => {
        // Checked again: the item or the caller's access may have gone while
        // the file was being written.
        requireDocument(callerId, itemId, "update");
        const oldKey = getContentKey(itemId);
        getDb()
          .update(items)
          .set({ contentKey, contentSize: bytes.length, contentType })
          .where(eq(items.id, itemId))
          .run();
        return { item: getItem(callerId, itemId), oldKey };
      },
      { behavior: "immediate" },
    );
    if (saved.oldKey !== null) {
      await deleteContent(saved.oldKey);
    }
    return saved.item;
  } catch (error) {
    await deleteContent(contentKey);
    throw error;
  }
}
