import { eq } from "drizzle-orm";
import type { NewGrantee } from "../../models/grant/new-grantee.js";
import { getDb } from "../../data/client.js";
import { teams } from "../../data/tables/teams.js";
import { AlreadyHasAccessError } from "../../errors/already-has-access-error.js";
import { UnknownTeamError } from "../../errors/unknown-team-error.js";
import { UnknownUserError } from "../../errors/unknown-user-error.js";
import { getTeamRole } from "../teams/get-team-role.js";
import { getUserByEmail } from "../users/get-user-by-email.js";

// Finds who to share with. The owning team and its members have access already.
export function resolveGrantee(
  owningTeamId: string,
  grantee: NewGrantee,
): { teamId: string } | { userId: string } {
  if (grantee.type === "team") {
    const { teamId } = grantee;
    if (teamId === owningTeamId) {
      throw new AlreadyHasAccessError();
    }
    const team = getDb()
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.id, teamId))
      .get();
    if (!team) {
      throw new UnknownTeamError();
    }
    return { teamId };
  }
  const user = getUserByEmail(grantee.email);
  if (!user) {
    throw new UnknownUserError();
  }
  if (getTeamRole(owningTeamId, user.id)) {
    throw new AlreadyHasAccessError();
  }
  return { userId: user.id };
}
