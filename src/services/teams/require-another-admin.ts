import { and, eq, ne } from "drizzle-orm";
import { getDb } from "../../data/client.js";
import { teamMembers } from "../../data/tables/team-members.js";
import { LastAdminError } from "../../errors/last-admin-error.js";

// Call before removing or demoting a member, in the same transaction.
export function requireAnotherAdmin(teamId: string, userId: string): void {
  const other = getDb()
    .select({ userId: teamMembers.userId })
    .from(teamMembers)
    .where(
      and(
        eq(teamMembers.teamId, teamId),
        eq(teamMembers.role, "admin"),
        ne(teamMembers.userId, userId),
      ),
    )
    .limit(1)
    .get();
  if (!other) {
    throw new LastAdminError();
  }
}
