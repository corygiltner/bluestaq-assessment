import { and, asc, eq, type SQL } from "drizzle-orm";
import type { Grant } from "../../models/grant/grant.js";
import type { Grantee } from "../../models/grant/grantee.js";
import { getDb } from "../../data/client.js";
import { grants } from "../../data/tables/grants.js";
import { teams } from "../../data/tables/teams.js";
import { users } from "../../data/tables/users.js";

// Grants on one item, with who each is for. Callers check access first.
export function findGrants(itemId: string, filter?: SQL): Grant[] {
  return getDb()
    .select({
      grant: grants,
      team: { name: teams.name, teamId: teams.id },
      user: {
        displayName: users.displayName,
        email: users.email,
        userId: users.id,
      },
    })
    .from(grants)
    .leftJoin(teams, eq(teams.id, grants.teamId))
    .leftJoin(users, eq(users.id, grants.userId))
    .where(and(eq(grants.itemId, itemId), filter))
    .orderBy(asc(grants.id))
    .all()
    .map(({ grant, team, user }) => ({
      createdAt: grant.createdAt,
      grantee: toGrantee(grant.id, team, user),
      id: grant.id,
      itemId: grant.itemId,
      level: grant.level,
      updatedAt: grant.updatedAt,
    }));
}

function toGrantee(
  grantId: string,
  team: null | { name: string; teamId: string },
  user: null | { displayName: string; email: string; userId: string },
): Grantee {
  if (user) return { ...user, type: "user" };
  if (team) return { ...team, type: "team" };
  throw new Error(`Grant ${grantId} has no user or team`);
}
