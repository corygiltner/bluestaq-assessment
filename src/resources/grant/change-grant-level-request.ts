import { z } from "zod";
import { parseBody } from "../parse-body.js";
import { accessLevelSchema } from "./access-level.js";

const changeGrantLevelRequestSchema = z.strictObject({
  level: accessLevelSchema,
});

export type ChangeGrantLevelRequest = z.infer<
  typeof changeGrantLevelRequestSchema
>;

export function parseChangeGrantLevelRequest(
  body: unknown,
): ChangeGrantLevelRequest {
  return parseBody(changeGrantLevelRequestSchema, body);
}
