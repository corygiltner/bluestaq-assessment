import { NotFoundError } from "./not-found-error.js";

export class MemberNotFoundError extends NotFoundError {
  constructor() {
    super("The user is not a member of the team.");
  }
}
