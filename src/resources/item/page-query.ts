import { z } from "zod";
import { parseBody } from "../parse-body.js";

const pageQuerySchema = z.object({
  cursor: z.uuid("Use the nextCursor of the previous page").optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type PageQuery = z.infer<typeof pageQuerySchema>;

export function parsePageQuery(query: unknown): PageQuery {
  return parseBody(pageQuerySchema, query);
}
