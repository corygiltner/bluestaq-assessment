import type { HealthResource } from "../../resources/health/health.js";

export function getHealth(): HealthResource {
  return { status: "ok" };
}
