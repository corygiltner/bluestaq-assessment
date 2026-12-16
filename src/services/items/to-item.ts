import type { ItemEntity } from "../../data/tables/items.js";
import type { Item } from "../../models/item/item.js";

export function toItem(entity: ItemEntity): Item {
  return {
    contentSize: entity.contentSize,
    contentType: entity.contentType,
    createdAt: entity.createdAt,
    createdBy: entity.createdBy,
    id: entity.id,
    name: entity.name,
    parentId: entity.parentId,
    teamId: entity.teamId,
    type: entity.type,
    updatedAt: entity.updatedAt,
  };
}
