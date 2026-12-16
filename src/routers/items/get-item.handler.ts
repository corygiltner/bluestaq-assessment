import type { ItemResource } from "../../resources/item/item.js";
import * as items from "../../services/items/get-item.js";
import { toItemResource } from "./to-item-resource.js";

export function getItem(callerId: string, itemId: string): ItemResource {
  return toItemResource(items.getItem(callerId, itemId));
}
