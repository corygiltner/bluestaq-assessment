import type { AccessLevel } from "../access/access-level.js";
import type { Grantee } from "./grantee.js";

export interface Grant {
  createdAt: Date;
  grantee: Grantee;
  id: string;
  itemId: string;
  level: AccessLevel;
  updatedAt: Date;
}
