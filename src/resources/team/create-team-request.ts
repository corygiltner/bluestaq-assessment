import { z } from "zod";
import { parseBody } from "../parse-body.js";
import { emailSchema } from "../user/email.js";

const createTeamRequestSchema = z.strictObject({
  adminEmail: emailSchema,
  name: z.string().min(1).max(100),
});

export type CreateTeamRequest = z.infer<typeof createTeamRequestSchema>;

export function parseCreateTeamRequest(body: unknown): CreateTeamRequest {
  return parseBody(createTeamRequestSchema, body);
}
