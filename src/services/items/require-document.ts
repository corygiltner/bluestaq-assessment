import type { Permission } from "../../models/access/permission.js";
import type { Item } from "../../models/item/item.js";
import { FolderContentError } from "../../errors/folder-content-error.js";
import { requireItemAccess } from "./require-item-access.js";

export function requireDocument(
  callerId: string,
  itemId: string,
  permission: Permission,
): Item {
  const item = requireItemAccess(callerId, itemId, permission);
  if (item.type !== "document") {
    throw new FolderContentError();
  }
  return item;
}
