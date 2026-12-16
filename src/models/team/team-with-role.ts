import type { TeamRole } from "./team-role.js";
import type { Team } from "./team.js";

export interface TeamWithRole extends Team {
  role: TeamRole;
}
