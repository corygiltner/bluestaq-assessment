import { eq, inArray, or, type SQL } from "drizzle-orm";
import { getDb } from "../../data/client.js";
import { grants } from "../../data/tables/grants.js";
import { teamMembers } from "../../data/tables/team-members.js";

// Matches the grants to a user and to every team they are in now.
export function grantedTo(userId: string): SQL | undefined {
  return or(
    eq(grants.userId, userId),
    inArray(
      grants.teamId,
      getDb()
        .select({ teamId: teamMembers.teamId })
        .from(teamMembers)
        .where(eq(teamMembers.userId, userId)),
    ),
  );
}
