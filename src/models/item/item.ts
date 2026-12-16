import type { ItemType } from "./item-type.js";

export interface Item {
  contentSize: null | number;
  contentType: null | string;
  createdAt: Date;
  createdBy: string;
  id: string;
  name: string;
  parentId: null | string;
  teamId: string;
  type: ItemType;
  updatedAt: Date;
}
