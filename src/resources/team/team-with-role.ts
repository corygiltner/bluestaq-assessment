import type { TeamResource } from "./team.js";

export interface TeamWithRoleResource extends TeamResource {
  role: "admin" | "member";
}
