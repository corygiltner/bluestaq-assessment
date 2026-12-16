import type { ItemContentResource } from "../../resources/item/item-content.js";
import * as items from "../../services/items/get-item-content.js";
import { toItemContentResource } from "./to-item-content-resource.js";

export async function getItemContent(
  callerId: string,
  itemId: string,
): Promise<ItemContentResource> {
  return toItemContentResource(await items.getItemContent(callerId, itemId));
}
