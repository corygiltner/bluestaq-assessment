import { ConflictError } from "./conflict-error.js";

export class LastAdminError extends ConflictError {
  constructor() {
    super("A team needs an admin. Make another member an admin first.");
  }
}
