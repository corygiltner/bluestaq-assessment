import { z } from "zod";
import { parseBody } from "../parse-body.js";
import { itemNameSchema } from "./item-name.js";

const updateItemRequestSchema = z
  .strictObject({
    name: itemNameSchema.optional(),
    parentId: z.uuid().nullable().optional(),
  })
  .refine(
    ({ name, parentId }) => name !== undefined || parentId !== undefined,
    "Give a name, a parentId or both",
  );

export type UpdateItemRequest = z.infer<typeof updateItemRequestSchema>;

export function parseUpdateItemRequest(body: unknown): UpdateItemRequest {
  return parseBody(updateItemRequestSchema, body);
}
