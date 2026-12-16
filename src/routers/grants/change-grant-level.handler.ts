import type { ChangeGrantLevelRequest } from "../../resources/grant/change-grant-level-request.js";
import type { GrantResource } from "../../resources/grant/grant.js";
import * as grants from "../../services/grants/change-grant-level.js";
import { toGrantResource } from "./to-grant-resource.js";

export function changeGrantLevel(
  callerId: string,
  itemId: string,
  grantId: string,
  { level }: ChangeGrantLevelRequest,
): GrantResource {
  return toGrantResource(
    grants.changeGrantLevel(callerId, itemId, grantId, level),
  );
}
