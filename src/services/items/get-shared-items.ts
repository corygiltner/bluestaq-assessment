import { inArray } from "drizzle-orm";
import type { ItemPage } from "../../models/item/item-page.js";
import type { PageRequest } from "../../models/item/page-request.js";
import { getDb } from "../../data/client.js";
import { grants } from "../../data/tables/grants.js";
import { items } from "../../data/tables/items.js";
import { grantedTo } from "../access/granted-to.js";
import { getItemPage } from "./get-item-page.js";

export function getSharedItems(callerId: string, page: PageRequest): ItemPage {
  return getItemPage(
    inArray(
      items.id,
      getDb()
        .select({ itemId: grants.itemId })
        .from(grants)
        .where(grantedTo(callerId)),
    ),
    page,
  );
}
