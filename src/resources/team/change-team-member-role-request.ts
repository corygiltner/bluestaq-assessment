import { z } from "zod";
import { parseBody } from "../parse-body.js";
import { teamRoleSchema } from "./team-role.js";

const changeTeamMemberRoleRequestSchema = z.strictObject({
  role: teamRoleSchema,
});

export type ChangeTeamMemberRoleRequest = z.infer<
  typeof changeTeamMemberRoleRequestSchema
>;

export function parseChangeTeamMemberRoleRequest(
  body: unknown,
): ChangeTeamMemberRoleRequest {
  return parseBody(changeTeamMemberRoleRequestSchema, body);
}
