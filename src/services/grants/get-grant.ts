import { eq } from "drizzle-orm";
import type { Grant } from "../../models/grant/grant.js";
import { grants } from "../../data/tables/grants.js";
import { GrantNotFoundError } from "../../errors/grant-not-found-error.js";
import { findGrants } from "./find-grants.js";

export function getGrant(itemId: string, grantId: string): Grant {
  const [grant] = findGrants(itemId, eq(grants.id, grantId));
  if (!grant) {
    throw new GrantNotFoundError();
  }
  return grant;
}
