import type { Item } from "../../models/item/item.js";
import { requireItemAccess } from "./require-item-access.js";

export function getItem(callerId: string, itemId: string): Item {
  return requireItemAccess(callerId, itemId, "read");
}
