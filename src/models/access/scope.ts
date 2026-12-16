import type { Permission } from "./permission.js";

// Permissions on a path, for example teams/{teamId}/items/{itemId}. A scope
// covers its own path and every path beneath it.
export interface Scope {
  path: string;
  permissions: readonly Permission[];
}
