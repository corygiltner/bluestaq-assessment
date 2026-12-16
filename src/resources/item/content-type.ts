import { MIMEType } from "node:util";
import { BadRequestError } from "../../errors/bad-request-error.js";

export function parseContentType(header: string | undefined): string {
  if (header !== undefined) {
    try {
      return new MIMEType(header).toString();
    } catch {
      // Reported below, as a missing header is.
    }
  }
  throw new BadRequestError("The Content-Type header must be a media type.");
}
