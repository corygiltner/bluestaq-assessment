import { BadRequestError } from "./bad-request-error.js";

export class UnknownParentError extends BadRequestError {
  constructor() {
    super("The parent is not an item of this team.");
  }
}
