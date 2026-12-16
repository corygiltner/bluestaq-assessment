import { NotFoundError } from "./not-found-error.js";

export class TeamNotFoundError extends NotFoundError {
  constructor() {
    super("The team does not exist.");
  }
}
