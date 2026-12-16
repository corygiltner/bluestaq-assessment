import { and, desc, eq, isNull, lt } from "drizzle-orm";
import type { ItemPage } from "../../models/item/item-page.js";
import type { PageRequest } from "../../models/item/page-request.js";
import { getDb } from "../../data/client.js";
import { items } from "../../data/tables/items.js";
import { toItem } from "./to-item.js";

// IDs are UUID v7, so ordering by ID is ordering by creation time. The cursor
// is the last ID of the previous page. Callers check access first.
export function getItemPage(
  teamId: string,
  parentId: null | string,
  { cursor, limit }: PageRequest,
): ItemPage {
  const rows = getDb()
    .select()
    .from(items)
    .where(
      and(
        eq(items.teamId, teamId),
        parentId === null
          ? isNull(items.parentId)
          : eq(items.parentId, parentId),
        cursor === undefined ? undefined : lt(items.id, cursor),
      ),
    )
    .orderBy(desc(items.id))
    // One more than asked for shows whether there is another page.
    .limit(limit + 1)
    .all();
  const page = rows.slice(0, limit);
  return {
    items: page.map(toItem),
    nextCursor: rows.length > limit ? (page.at(-1)?.id ?? null) : null,
  };
}
