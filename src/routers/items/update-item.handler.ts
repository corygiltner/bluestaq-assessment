import type { ItemResource } from "../../resources/item/item.js";
import type { UpdateItemRequest } from "../../resources/item/update-item-request.js";
import * as items from "../../services/items/update-item.js";
import { toItemResource } from "./to-item-resource.js";

export function updateItem(
  callerId: string,
  itemId: string,
  { name, parentId }: UpdateItemRequest,
): ItemResource {
  return toItemResource(items.updateItem(callerId, itemId, { name, parentId }));
}
