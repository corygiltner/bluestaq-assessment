import type { ItemPageResource } from "../../resources/item/item-page.js";
import type { PageQuery } from "../../resources/item/page-query.js";
import { getItemChildren } from "../../services/items/get-item-children.js";
import { toItemPageResource } from "./to-item-page-resource.js";

export function listItemChildren(
  callerId: string,
  itemId: string,
  { cursor, limit }: PageQuery,
): ItemPageResource {
  return toItemPageResource(
    getItemChildren(callerId, itemId, { cursor, limit }),
  );
}
