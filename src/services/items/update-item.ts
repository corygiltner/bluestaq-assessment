import { eq } from "drizzle-orm";
import type { ItemChanges } from "../../models/item/item-changes.js";
import type { Item } from "../../models/item/item.js";
import { getDb } from "../../data/client.js";
import { items } from "../../data/tables/items.js";
import { CircularParentError } from "../../errors/circular-parent-error.js";
import { getItem } from "./get-item.js";
import { isInSubtree } from "./is-in-subtree.js";
import { requireParent } from "./require-parent.js";

// Immediate, so two moves cannot each pass the check and together form a loop.
export function updateItem(
  callerId: string,
  itemId: string,
  { name, parentId }: ItemChanges,
): Item {
  return getDb().transaction(
    () => {
      const { teamId } = getItem(callerId, itemId);
      if (parentId) {
        requireParent(teamId, parentId);
        if (isInSubtree(parentId, itemId)) {
          throw new CircularParentError();
        }
      }
      getDb()
        .update(items)
        .set({ name, parentId })
        .where(eq(items.id, itemId))
        .run();
      return getItem(callerId, itemId);
    },
    { behavior: "immediate" },
  );
}
