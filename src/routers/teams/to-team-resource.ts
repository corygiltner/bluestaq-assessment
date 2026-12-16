import type { Team } from "../../models/team/team.js";
import type { TeamResource } from "../../resources/team/team.js";

export function toTeamResource(team: Team): TeamResource {
  return {
    createdAt: team.createdAt.toISOString(),
    id: team.id,
    name: team.name,
  };
}
