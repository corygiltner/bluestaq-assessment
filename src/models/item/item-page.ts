import type { Item } from "./item.js";

export interface ItemPage {
  items: Item[];
  nextCursor: null | string;
}
