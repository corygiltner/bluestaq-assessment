import type { TeamRole } from "./team-role.js";

export interface TeamMember {
  displayName: string;
  email: string;
  role: TeamRole;
  userId: string;
}
