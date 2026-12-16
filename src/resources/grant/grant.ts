import type { GranteeResource } from "./grantee.js";

export interface GrantResource {
  createdAt: string;
  grantee: GranteeResource;
  id: string;
  itemId: string;
  level: "comment" | "edit" | "read";
  updatedAt: string;
}
