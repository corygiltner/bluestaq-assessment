import type { ItemPageResource } from "../../resources/item/item-page.js";
import type { PageQuery } from "../../resources/item/page-query.js";
import { getSharedItems } from "../../services/items/get-shared-items.js";
import { toItemPageResource } from "./to-item-page-resource.js";

export function listSharedItems(
  callerId: string,
  { cursor, limit }: PageQuery,
): ItemPageResource {
  return toItemPageResource(getSharedItems(callerId, { cursor, limit }));
}
