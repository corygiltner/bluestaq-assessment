import type { Item } from "../../models/item/item.js";
import { FolderContentError } from "../../errors/folder-content-error.js";
import { getItem } from "./get-item.js";

export function requireDocument(callerId: string, itemId: string): Item {
  const item = getItem(callerId, itemId);
  if (item.type !== "document") {
    throw new FolderContentError();
  }
  return item;
}
