import { NotFoundError } from "./not-found-error.js";

export class ContentNotFoundError extends NotFoundError {
  constructor() {
    super("The document has no content yet.");
  }
}
