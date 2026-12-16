import { eq } from "drizzle-orm";
import type { Permission } from "../../models/access/permission.js";
import type { Item } from "../../models/item/item.js";
import { getDb } from "../../data/client.js";
import { items } from "../../data/tables/items.js";
import { InsufficientAccessError } from "../../errors/insufficient-access-error.js";
import { ItemNotFoundError } from "../../errors/item-not-found-error.js";
import { getItemAccess } from "../access/get-item-access.js";
import { hasPermission } from "../access/has-permission.js";
import { toItem } from "./to-item.js";

// Someone who cannot read an item cannot tell it apart from a missing one.
export function requireItemAccess(
  callerId: string,
  itemId: string,
  permission: Permission,
): Item {
  const entity = getDb().select().from(items).where(eq(items.id, itemId)).get();
  if (!entity) {
    throw new ItemNotFoundError();
  }
  const item = toItem(entity);
  const { path, scopes } = getItemAccess(callerId, item);
  if (!hasPermission(scopes, path, "read")) {
    throw new ItemNotFoundError();
  }
  if (!hasPermission(scopes, path, permission)) {
    throw new InsufficientAccessError();
  }
  return item;
}
