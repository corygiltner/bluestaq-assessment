import type { ItemPage } from "../../models/item/item-page.js";
import type { ItemPageResource } from "../../resources/item/item-page.js";
import { toItemResource } from "./to-item-resource.js";

export function toItemPageResource(page: ItemPage): ItemPageResource {
  return {
    items: page.items.map(toItemResource),
    nextCursor: page.nextCursor,
  };
}
