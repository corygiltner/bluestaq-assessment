import { UnauthorizedError } from "./unauthorized-error.js";

export class InvalidTokenError extends UnauthorizedError {
  constructor() {
    super("The access token is missing, invalid or expired.");
  }
}
