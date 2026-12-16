import { ConflictError } from "./conflict-error.js";

export class EmailInUseError extends ConflictError {
  constructor() {
    super("The email is already in use.");
  }
}
