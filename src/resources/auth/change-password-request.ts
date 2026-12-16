import { z } from "zod";
import { parseBody } from "../parse-body.js";
import { newPasswordSchema } from "../user/new-password.js";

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
