import { ForbiddenError } from "./forbidden-error.js";

export class InsufficientAccessError extends ForbiddenError {
  constructor() {
    super("Your access to this item does not allow this.");
  }
}
