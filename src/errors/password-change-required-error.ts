import { ForbiddenError } from "./forbidden-error.js";

export class PasswordChangeRequiredError extends ForbiddenError {
  constructor() {
    super("Replace your temporary password first.");
  }
}
