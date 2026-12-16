import { eq } from "drizzle-orm";
import type { TeamWithMembers } from "../../models/team/team-with-members.js";
import { getDb } from "../../data/client.js";
import { teams } from "../../data/tables/teams.js";
import { TeamNotFoundError } from "../../errors/team-not-found-error.js";
import { getTeamMembers } from "./get-team-members.js";
import { requireTeamMember } from "./require-team-member.js";
import { toTeam } from "./to-team.js";

export function getTeam(callerId: string, teamId: string): TeamWithMembers {
  requireTeamMember(teamId, callerId);
  const entity = getDb().select().from(teams).where(eq(teams.id, teamId)).get();
  if (!entity) {
    throw new TeamNotFoundError();
  }
  return { ...toTeam(entity), members: getTeamMembers(teamId) };
}
