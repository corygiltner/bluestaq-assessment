import { BadRequestError } from "../../errors/bad-request-error.js";
import { getUserCredentials } from "../users/get-user-credentials.js";
import { replacePassword } from "../users/replace-password.js";
import { hashPassword } from "./hash-password.js";
import { verifyPassword } from "./verify-password.js";

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const credentials = getUserCredentials(userId);
  if (
    !credentials ||
    !(await verifyPassword(currentPassword, credentials.passwordHash))
  ) {
    throw new BadRequestError("The current password is wrong.");
  }
  // Otherwise a temporary password could be "replaced" with itself.
  if (newPassword === currentPassword) {
    throw new BadRequestError(
      "The new password must differ from the current one.",
    );
  }
  replacePassword(userId, await hashPassword(newPassword));
}
