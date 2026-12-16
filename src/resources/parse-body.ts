import { z } from "zod";
import { BadRequestError } from "../errors/bad-request-error.js";

// The message names the fields that failed but never repeats their values.
export function parseBody<T extends z.ZodType>(
  schema: T,
  body: unknown,
): z.output<T> {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new BadRequestError(
      result.error.issues
        .map(({ message, path }) => `${path.join(".") || "body"}: ${message}`)
        .join("; "),
    );
  }
  return result.data;
}
