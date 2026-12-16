import { z } from "zod";
import { parseBody } from "../parse-body.js";
import { emailSchema } from "./email.js";
import { newPasswordSchema } from "./new-password.js";

const createUserRequestSchema = z.strictObject({
  displayName: z.string().min(1).max(100),
  email: emailSchema,
  temporaryPassword: newPasswordSchema,
});

export type CreateUserRequest = z.infer<typeof createUserRequestSchema>;

export function parseCreateUserRequest(body: unknown): CreateUserRequest {
  return parseBody(createUserRequestSchema, body);
}
