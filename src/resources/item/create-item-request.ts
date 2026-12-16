import { z } from "zod";
import { parseBody } from "../parse-body.js";
import { itemNameSchema } from "./item-name.js";
import { itemTypeSchema } from "./item-type.js";

const createItemRequestSchema = z.strictObject({
  name: itemNameSchema,
  parentId: z.uuid().nullable().default(null),
  type: itemTypeSchema,
});

export type CreateItemRequest = z.infer<typeof createItemRequestSchema>;

export function parseCreateItemRequest(body: unknown): CreateItemRequest {
  return parseBody(createItemRequestSchema, body);
}
