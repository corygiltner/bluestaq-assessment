import { TeamNotFoundError } from "../../errors/team-not-found-error.js";
import { getTeamRole } from "../teams/get-team-role.js";
import { requireItemAccess } from "./require-item-access.js";
import { requireParent } from "./require-parent.js";

// A member can create anywhere in the team's tree. Anyone else needs a parent
// that was shared with them.
export function requireCreateAccess(
  callerId: string,
  teamId: string,
  parentId: null | string,
): void {
  if (getTeamRole(teamId, callerId)) {
    if (parentId !== null) {
      requireParent(teamId, parentId);
    }
    return;
  }
  if (
    parentId === null ||
    requireItemAccess(callerId, parentId, "create").teamId !== teamId
  ) {
    throw new TeamNotFoundError();
  }
}
