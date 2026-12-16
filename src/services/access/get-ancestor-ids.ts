import { sql } from "drizzle-orm";
import { getDb } from "../../data/client.js";
import { items } from "../../data/tables/items.js";

// From the top of the tree down to the item itself, which comes last.
export function getAncestorIds(itemId: string): string[] {
  return getDb()
    .all<{ id: string }>(
      sql`
        with recursive ancestors(id, parent_id, distance) as (
          select id, parent_id, 0 from ${items} where id = ${itemId}
          union all
          select parent.id, parent.parent_id, ancestors.distance + 1
          from ${items} as parent
          join ancestors on parent.id = ancestors.parent_id
        )
        select id from ancestors order by distance desc
      `,
    )
    .map(({ id }) => id);
}
