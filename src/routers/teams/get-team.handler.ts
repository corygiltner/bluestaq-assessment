import type { TeamWithMembersResource } from "../../resources/team/team-with-members.js";
import * as teams from "../../services/teams/get-team.js";
import { toTeamMemberResource } from "./to-team-member-resource.js";
import { toTeamResource } from "./to-team-resource.js";

export function getTeam(
  callerId: string,
  teamId: string,
): TeamWithMembersResource {
  const team = teams.getTeam(callerId, teamId);
  return {
    ...toTeamResource(team),
    members: team.members.map(toTeamMemberResource),
  };
}
