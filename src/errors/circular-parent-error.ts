import { ConflictError } from "./conflict-error.js";

export class CircularParentError extends ConflictError {
  constructor() {
    super("An item cannot be moved inside itself or anything beneath it.");
  }
}
