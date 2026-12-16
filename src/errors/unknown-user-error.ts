import { BadRequestError } from "./bad-request-error.js";

export class UnknownUserError extends BadRequestError {
  constructor() {
    super("No user has this email.");
  }
}
