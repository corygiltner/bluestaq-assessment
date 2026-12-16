import { NotFoundError } from "./not-found-error.js";

export class GrantNotFoundError extends NotFoundError {
  constructor() {
    super("The grant does not exist.");
  }
}
