import { and, eq } from "drizzle-orm";
import type { TeamRole } from "../../models/team/team-role.js";
import { getDb } from "../../data/client.js";
import { teamMembers } from "../../data/tables/team-members.js";

// Returns undefined when the user is not a member or there is no such team.
export function getTeamRole(
  teamId: string,
  userId: string,
): TeamRole | undefined {
  return getDb()
    .select({ role: teamMembers.role })
    .from(teamMembers)
    .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)))
    .get()?.role;
}
