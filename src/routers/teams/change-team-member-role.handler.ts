import type { ChangeTeamMemberRoleRequest } from "../../resources/team/change-team-member-role-request.js";
import type { TeamMemberResource } from "../../resources/team/team-member.js";
import * as teams from "../../services/teams/change-team-member-role.js";
import { toTeamMemberResource } from "./to-team-member-resource.js";

export function changeTeamMemberRole(
  callerId: string,
  teamId: string,
  userId: string,
  { role }: ChangeTeamMemberRoleRequest,
): TeamMemberResource {
  return toTeamMemberResource(
    teams.changeTeamMemberRole(callerId, teamId, userId, role),
  );
}
