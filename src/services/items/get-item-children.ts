import { and, eq } from "drizzle-orm";
import type { ItemPage } from "../../models/item/item-page.js";
import type { PageRequest } from "../../models/item/page-request.js";
import { items } from "../../data/tables/items.js";
import { getItemPage } from "./get-item-page.js";
import { getItem } from "./get-item.js";

export function getItemChildren(
  callerId: string,
  itemId: string,
  page: PageRequest,
): ItemPage {
  const { teamId } = getItem(callerId, itemId);
  return getItemPage(
    and(eq(items.parentId, itemId), eq(items.teamId, teamId)),
    page,
  );
}
