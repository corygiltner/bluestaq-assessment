import { eq } from "drizzle-orm";
import type { Item } from "../../models/item/item.js";
import { getDb } from "../../data/client.js";
import { items } from "../../data/tables/items.js";
import { ItemNotFoundError } from "../../errors/item-not-found-error.js";
import { getTeamRole } from "../teams/get-team-role.js";
import { toItem } from "./to-item.js";

// Someone outside the team cannot tell an item apart from a missing one.
export function getItem(callerId: string, itemId: string): Item {
  const entity = getDb().select().from(items).where(eq(items.id, itemId)).get();
  if (!entity || !getTeamRole(entity.teamId, callerId)) {
    throw new ItemNotFoundError();
  }
  return toItem(entity);
}
