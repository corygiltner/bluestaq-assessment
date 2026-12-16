// A field left out stays as it is. A null parent is the top of the tree.
export interface ItemChanges {
  name?: string | undefined;
  parentId?: null | string | undefined;
}
