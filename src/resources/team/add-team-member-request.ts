import { z } from "zod";
import { parseBody } from "../parse-body.js";
import { emailSchema } from "../user/email.js";
import { teamRoleSchema } from "./team-role.js";

const addTeamMemberRequestSchema = z.strictObject({
  email: emailSchema,
  role: teamRoleSchema,
});

export type AddTeamMemberRequest = z.infer<typeof addTeamMemberRequestSchema>;

export function parseAddTeamMemberRequest(body: unknown): AddTeamMemberRequest {
  return parseBody(addTeamMemberRequestSchema, body);
}
