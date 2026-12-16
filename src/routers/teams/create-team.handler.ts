import type { User } from "../../models/user/user.js";
import type { CreateTeamRequest } from "../../resources/team/create-team-request.js";
import type { TeamResource } from "../../resources/team/team.js";
import * as teams from "../../services/teams/create-team.js";
import { toTeamResource } from "./to-team-resource.js";

export function createTeam(
  caller: User,
  { adminEmail, name }: CreateTeamRequest,
): TeamResource {
  return toTeamResource(teams.createTeam(caller, name, adminEmail));
}
