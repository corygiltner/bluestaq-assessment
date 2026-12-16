import type { TeamEntity } from "../../data/tables/teams.js";
import type { Team } from "../../models/team/team.js";

export function toTeam(entity: TeamEntity): Team {
  return {
    createdAt: entity.createdAt,
    id: entity.id,
    name: entity.name,
    updatedAt: entity.updatedAt,
  };
}
