import type { Item } from "../../models/item/item.js";
import type { NewItem } from "../../models/item/new-item.js";
import { getDb } from "../../data/client.js";
import { items } from "../../data/tables/items.js";
import { requireCreateAccess } from "./require-create-access.js";
import { toItem } from "./to-item.js";

export function createItem(
  callerId: string,
  { name, parentId, teamId, type }: NewItem,
): Item {
  requireCreateAccess(callerId, teamId, parentId);
  return toItem(
    getDb()
      .insert(items)
      .values({ createdBy: callerId, name, parentId, teamId, type })
      .returning()
      .get(),
  );
}
