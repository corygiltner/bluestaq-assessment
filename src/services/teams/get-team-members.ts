import { asc, eq } from "drizzle-orm";
import type { TeamMember } from "../../models/team/team-member.js";
import { getDb } from "../../data/client.js";
import { teamMembers } from "../../data/tables/team-members.js";
import { users } from "../../data/tables/users.js";

export function getTeamMembers(teamId: string): TeamMember[] {
  return getDb()
    .select({
      displayName: users.displayName,
      email: users.email,
      role: teamMembers.role,
      userId: users.id,
    })
    .from(teamMembers)
    .innerJoin(users, eq(users.id, teamMembers.userId))
    .where(eq(teamMembers.teamId, teamId))
    .orderBy(asc(teamMembers.createdAt), asc(users.id))
    .all();
}
