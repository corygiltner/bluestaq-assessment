import type { TeamMember } from "../../models/team/team-member.js";
import type { TeamMemberResource } from "../../resources/team/team-member.js";

export function toTeamMemberResource(member: TeamMember): TeamMemberResource {
  return {
    displayName: member.displayName,
    email: member.email,
    role: member.role,
    userId: member.userId,
  };
}
