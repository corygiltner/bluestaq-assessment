import type { HealthResource } from "../../resources/health.js";

export function getHealth(): HealthResource {
  return { status: "ok" };
}
