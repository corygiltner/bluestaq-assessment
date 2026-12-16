export interface ItemResource {
  contentSize: null | number;
  contentType: null | string;
  createdAt: string;
  createdBy: string;
  id: string;
  name: string;
  parentId: null | string;
  teamId: string;
  type: "document" | "folder";
  updatedAt: string;
}
