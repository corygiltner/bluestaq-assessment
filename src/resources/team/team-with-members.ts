import type { TeamMemberResource } from "./team-member.js";
import type { TeamResource } from "./team.js";

export interface TeamWithMembersResource extends TeamResource {
  members: TeamMemberResource[];
}
