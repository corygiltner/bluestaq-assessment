import type { CreateItemRequest } from "../../resources/item/create-item-request.js";
import type { ItemResource } from "../../resources/item/item.js";
import * as items from "../../services/items/create-item.js";
import { toItemResource } from "./to-item-resource.js";

export function createItem(
  callerId: string,
  teamId: string,
  { name, parentId, type }: CreateItemRequest,
): ItemResource {
  return toItemResource(
    items.createItem(callerId, { name, parentId, teamId, type }),
  );
}
