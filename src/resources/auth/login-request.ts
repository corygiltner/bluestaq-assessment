import { z } from "zod";
import { parseBody } from "../parse-body.js";
import { emailSchema } from "../user/email.js";

const loginRequestSchema = z.strictObject({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export function parseLoginRequest(body: unknown): LoginRequest {
  return parseBody(loginRequestSchema, body);
}
