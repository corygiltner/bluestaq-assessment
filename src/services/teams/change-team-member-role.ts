import { and, eq } from "drizzle-orm";
import type { TeamMember } from "../../models/team/team-member.js";
import type { TeamRole } from "../../models/team/team-role.js";
import { getDb } from "../../data/client.js";
import { teamMembers } from "../../data/tables/team-members.js";
import { MemberNotFoundError } from "../../errors/member-not-found-error.js";
import { getTeamMembers } from "./get-team-members.js";
import { requireAnotherAdmin } from "./require-another-admin.js";
import { requireTeamAdmin } from "./require-team-admin.js";

// Immediate, so two admins demoting each other cannot both pass the check.
export function changeTeamMemberRole(
  callerId: string,
  teamId: string,
  userId: string,
  role: TeamRole,
): TeamMember {
  return getDb().transaction(
    () => {
      requireTeamAdmin(teamId, callerId);
      const member = getTeamMembers(teamId).find((m) => m.userId === userId);
      if (!member) {
        throw new MemberNotFoundError();
      }
      if (member.role === "admin" && role !== "admin") {
        requireAnotherAdmin(teamId, userId);
      }
      getDb()
        .update(teamMembers)
        .set({ role })
        .where(
          and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)),
        )
        .run();
      return { ...member, role };
    },
    { behavior: "immediate" },
  );
}
