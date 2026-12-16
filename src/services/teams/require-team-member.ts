import type { TeamRole } from "../../models/team/team-role.js";
import { TeamNotFoundError } from "../../errors/team-not-found-error.js";
import { getTeamRole } from "./get-team-role.js";

// Someone outside a team cannot tell it apart from one that does not exist.
export function requireTeamMember(teamId: string, userId: string): TeamRole {
  const role = getTeamRole(teamId, userId);
  if (!role) {
    throw new TeamNotFoundError();
  }
  return role;
}
