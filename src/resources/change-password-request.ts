import { z } from "zod";
import { newPasswordSchema } from "./new-password.js";
import { parseBody } from "./parse-body.js";

const changePasswordRequestSchema = z.strictObject({
  currentPassword: z.string().min(1).max(128),
  newPassword: newPasswordSchema,
});

export type ChangePasswordRequest = z.infer<typeof changePasswordRequestSchema>;

export function parseChangePasswordRequest(
  body: unknown,
): ChangePasswordRequest {
  return parseBody(changePasswordRequestSchema, body);
}
