import { UnauthorizedError } from "./unauthorized-error.js";

export class InvalidCredentialsError extends UnauthorizedError {
  constructor() {
    super("The email or the password is wrong.");
  }
}
