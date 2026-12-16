import type { CreateGrantRequest } from "../../resources/grant/create-grant-request.js";
import type { GrantResource } from "../../resources/grant/grant.js";
import * as grants from "../../services/grants/share-item.js";
import { toGrantResource } from "./to-grant-resource.js";

export function shareItem(
  callerId: string,
  itemId: string,
  { grantee, level }: CreateGrantRequest,
): { grant: GrantResource; isNew: boolean } {
  const { grant, isNew } = grants.shareItem(callerId, itemId, grantee, level);
  return { grant: toGrantResource(grant), isNew };
}
