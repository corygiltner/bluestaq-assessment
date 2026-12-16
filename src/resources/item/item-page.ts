import type { ItemResource } from "./item.js";

export interface ItemPageResource {
  items: ItemResource[];
  nextCursor: null | string;
}
