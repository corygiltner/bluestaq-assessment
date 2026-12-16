import { ConflictError } from "./conflict-error.js";

export class AlreadyMemberError extends ConflictError {
  constructor() {
    super("The user is already a member of the team.");
  }
}
