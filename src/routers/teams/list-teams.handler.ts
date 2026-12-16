import type { TeamListResource } from "../../resources/team/team-list.js";
import { getTeamsForUser } from "../../services/teams/get-teams-for-user.js";
import { toTeamResource } from "./to-team-resource.js";

export function listTeams(callerId: string): TeamListResource {
  return {
    teams: getTeamsForUser(callerId).map((team) => ({
      ...toTeamResource(team),
      role: team.role,
    })),
  };
}
