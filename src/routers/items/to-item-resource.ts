import type { Item } from "../../models/item/item.js";
import type { ItemResource } from "../../resources/item/item.js";

export function toItemResource(item: Item): ItemResource {
  return {
    contentSize: item.contentSize,
    contentType: item.contentType,
    createdAt: item.createdAt.toISOString(),
    createdBy: item.createdBy,
    id: item.id,
    name: item.name,
    parentId: item.parentId,
    teamId: item.teamId,
    type: item.type,
    updatedAt: item.updatedAt.toISOString(),
  };
}
