import { and, eq } from "drizzle-orm";
import { getDb } from "../../data/client.js";
import { teamMembers } from "../../data/tables/team-members.js";
import { MemberNotFoundError } from "../../errors/member-not-found-error.js";
import { getTeamRole } from "./get-team-role.js";
import { requireAnotherAdmin } from "./require-another-admin.js";
import { requireTeamAdmin } from "./require-team-admin.js";

// Immediate, so two admins removing each other cannot both pass the check.
export function removeTeamMember(
  callerId: string,
  teamId: string,
  userId: string,
): void {
  getDb().transaction(
    () => {
      requireTeamAdmin(teamId, callerId);
      const role = getTeamRole(teamId, userId);
      if (!role) {
        throw new MemberNotFoundError();
      }
      if (role === "admin") {
        requireAnotherAdmin(teamId, userId);
      }
      getDb()
        .delete(teamMembers)
        .where(
          and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)),
        )
        .run();
    },
    { behavior: "immediate" },
  );
}
