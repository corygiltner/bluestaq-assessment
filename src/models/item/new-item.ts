import type { Item } from "./item.js";

export type NewItem = Pick<Item, "name" | "parentId" | "teamId" | "type">;
