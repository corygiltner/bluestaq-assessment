import type { ItemPage } from "../../models/item/item-page.js";
import type { PageRequest } from "../../models/item/page-request.js";
import { requireTeamMember } from "../teams/require-team-member.js";
import { getItemPage } from "./get-item-page.js";

export function getTeamItems(
  callerId: string,
  teamId: string,
  page: PageRequest,
): ItemPage {
  requireTeamMember(teamId, callerId);
  return getItemPage(teamId, null, page);
}
