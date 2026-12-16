import { sql, type SQL } from "drizzle-orm";
import { items } from "../../data/tables/items.js";

// A subquery for the IDs of an item and everything beneath it.
export function subtreeIds(itemId: string): SQL {
  return sql`(
    with recursive subtree(id) as (
      select ${itemId}
      union
      select child.id from ${items} as child
      join subtree on child.parent_id = subtree.id
    )
    select id from subtree
  )`;
}
