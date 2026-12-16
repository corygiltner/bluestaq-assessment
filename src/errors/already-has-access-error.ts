import { BadRequestError } from "./bad-request-error.js";

export class AlreadyHasAccessError extends BadRequestError {
  constructor() {
    super("The team that owns the item, and its members, already have access.");
  }
}
