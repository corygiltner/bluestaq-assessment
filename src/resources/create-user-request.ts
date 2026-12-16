import { z } from "zod";
import { newPasswordSchema } from "./new-password.js";
import { parseBody } from "./parse-body.js";

const createUserRequestSchema = z.strictObject({
  displayName: z.string().min(1).max(100),
  email: z.email().max(254),
  temporaryPassword: newPasswordSchema,
});

export type CreateUserRequest = z.infer<typeof createUserRequestSchema>;

export function parseCreateUserRequest(body: unknown): CreateUserRequest {
  return parseBody(createUserRequestSchema, body);
}
