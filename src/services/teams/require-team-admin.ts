import { ForbiddenError } from "../../errors/forbidden-error.js";
import { requireTeamMember } from "./require-team-member.js";

export function requireTeamAdmin(teamId: string, userId: string): void {
  if (requireTeamMember(teamId, userId) !== "admin") {
    throw new ForbiddenError("Only an admin of the team can do this.");
  }
}
