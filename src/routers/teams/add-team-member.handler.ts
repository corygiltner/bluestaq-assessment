import type { AddTeamMemberRequest } from "../../resources/team/add-team-member-request.js";
import type { TeamMemberResource } from "../../resources/team/team-member.js";
import * as teams from "../../services/teams/add-team-member.js";
import { toTeamMemberResource } from "./to-team-member-resource.js";

export function addTeamMember(
  callerId: string,
  teamId: string,
  { email, role }: AddTeamMemberRequest,
): TeamMemberResource {
  return toTeamMemberResource(
    teams.addTeamMember(callerId, teamId, email, role),
  );
}
