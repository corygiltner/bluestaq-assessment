import type { Team } from "../../models/team/team.js";
import type { User } from "../../models/user/user.js";
import { getDb } from "../../data/client.js";
import { teamMembers } from "../../data/tables/team-members.js";
import { teams } from "../../data/tables/teams.js";
import { UnknownUserError } from "../../errors/unknown-user-error.js";
import { getUserByEmail } from "../users/get-user-by-email.js";
import { requireAccountAdmin } from "../users/require-account-admin.js";
import { toTeam } from "./to-team.js";

// A team always has an admin, so both rows are written or neither is.
export function createTeam(
  caller: User,
  name: string,
  adminEmail: string,
): Team {
  requireAccountAdmin(caller);
  const admin = getUserByEmail(adminEmail);
  if (!admin) {
    throw new UnknownUserError();
  }
  return getDb().transaction((tx) => {
    const team = tx.insert(teams).values({ name }).returning().get();
    tx.insert(teamMembers)
      .values({ role: "admin", teamId: team.id, userId: admin.id })
      .run();
    return toTeam(team);
  });
}
