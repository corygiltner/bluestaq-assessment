import type { Grant } from "../../models/grant/grant.js";
import { requireItemAccess } from "../items/require-item-access.js";
import { findGrants } from "./find-grants.js";

export function getItemGrants(callerId: string, itemId: string): Grant[] {
  requireItemAccess(callerId, itemId, "admin");
  return findGrants(itemId);
}
