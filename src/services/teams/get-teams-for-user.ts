import { asc, eq } from "drizzle-orm";
import type { TeamWithRole } from "../../models/team/team-with-role.js";
import { getDb } from "../../data/client.js";
import { teamMembers } from "../../data/tables/team-members.js";
import { teams } from "../../data/tables/teams.js";
import { toTeam } from "./to-team.js";

export function getTeamsForUser(userId: string): TeamWithRole[] {
  return getDb()
    .select({ role: teamMembers.role, team: teams })
    .from(teamMembers)
    .innerJoin(teams, eq(teams.id, teamMembers.teamId))
    .where(eq(teamMembers.userId, userId))
    .orderBy(asc(teams.id))
    .all()
    .map(({ role, team }) => ({ ...toTeam(team), role }));
}
