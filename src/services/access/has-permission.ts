import type { Permission } from "../../models/access/permission.js";
import type { Scope } from "../../models/access/scope.js";

// The slash keeps a path from covering another that only starts the same.
function covers(scopePath: string, path: string): boolean {
  return path === scopePath || path.startsWith(`${scopePath}/`);
}

export function hasPermission(
  scopes: Scope[],
  path: string,
  permission: Permission,
): boolean {
  return scopes.some(
    (scope) =>
      covers(scope.path, path) &&
      (scope.permissions.includes("admin") ||
        scope.permissions.includes(permission)),
  );
}
