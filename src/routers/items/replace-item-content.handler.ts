import type { ItemResource } from "../../resources/item/item.js";
import * as items from "../../services/items/replace-item-content.js";
import { toItemResource } from "./to-item-resource.js";

export async function replaceItemContent(
  callerId: string,
  itemId: string,
  contentType: string,
  bytes: Buffer,
): Promise<ItemResource> {
  return toItemResource(
    await items.replaceItemContent(callerId, itemId, contentType, bytes),
  );
}
