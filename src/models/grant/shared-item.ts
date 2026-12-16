import type { Grant } from "./grant.js";

export interface SharedItem {
  grant: Grant;
  // False when an existing grant had its level replaced.
  isNew: boolean;
}
