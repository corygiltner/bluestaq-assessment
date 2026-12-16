import type { GrantListResource } from "../../resources/grant/grant-list.js";
import { getItemGrants } from "../../services/grants/get-item-grants.js";
import { toGrantResource } from "./to-grant-resource.js";

export function listItemGrants(
  callerId: string,
  itemId: string,
): GrantListResource {
  return { grants: getItemGrants(callerId, itemId).map(toGrantResource) };
}
