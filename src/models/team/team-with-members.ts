import type { TeamMember } from "./team-member.js";
import type { Team } from "./team.js";

export interface TeamWithMembers extends Team {
  members: TeamMember[];
}
