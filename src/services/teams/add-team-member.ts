import type { TeamMember } from "../../models/team/team-member.js";
import type { TeamRole } from "../../models/team/team-role.js";
import { getDb } from "../../data/client.js";
import { isUniqueViolation } from "../../data/is-unique-violation.js";
import { teamMembers } from "../../data/tables/team-members.js";
import { AlreadyMemberError } from "../../errors/already-member-error.js";
import { UnknownUserError } from "../../errors/unknown-user-error.js";
import { getUserByEmail } from "../users/get-user-by-email.js";
import { requireTeamAdmin } from "./require-team-admin.js";

export function addTeamMember(
  callerId: string,
  teamId: string,
  email: string,
  role: TeamRole,
): TeamMember {
  requireTeamAdmin(teamId, callerId);
  const user = getUserByEmail(email);
  if (!user) {
    throw new UnknownUserError();
  }
  try {
    getDb().insert(teamMembers).values({ role, teamId, userId: user.id }).run();
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AlreadyMemberError();
    }
    throw error;
  }
  return {
    displayName: user.displayName,
    email: user.email,
    role,
    userId: user.id,
  };
}
