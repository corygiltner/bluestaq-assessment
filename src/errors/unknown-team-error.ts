import { BadRequestError } from "./bad-request-error.js";

export class UnknownTeamError extends BadRequestError {
  constructor() {
    super("No team has this ID.");
  }
}
