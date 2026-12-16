import { z } from "zod";
import { parseBody } from "../parse-body.js";
import { emailSchema } from "../user/email.js";
import { accessLevelSchema } from "./access-level.js";

const createGrantRequestSchema = z.strictObject({
  grantee: z.discriminatedUnion("type", [
    z.strictObject({ email: emailSchema, type: z.literal("user") }),
    z.strictObject({ teamId: z.uuid(), type: z.literal("team") }),
  ]),
  level: accessLevelSchema,
});

export type CreateGrantRequest = z.infer<typeof createGrantRequestSchema>;

export function parseCreateGrantRequest(body: unknown): CreateGrantRequest {
  return parseBody(createGrantRequestSchema, body);
}
