import { NotFoundError } from "./not-found-error.js";

export class ItemNotFoundError extends NotFoundError {
  constructor() {
    super("The item does not exist.");
  }
}
