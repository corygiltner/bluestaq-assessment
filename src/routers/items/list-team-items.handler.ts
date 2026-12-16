import type { ItemPageResource } from "../../resources/item/item-page.js";
import type { PageQuery } from "../../resources/item/page-query.js";
import { getTeamItems } from "../../services/items/get-team-items.js";
import { toItemPageResource } from "./to-item-page-resource.js";

export function listTeamItems(
  callerId: string,
  teamId: string,
  { cursor, limit }: PageQuery,
): ItemPageResource {
  return toItemPageResource(getTeamItems(callerId, teamId, { cursor, limit }));
}
