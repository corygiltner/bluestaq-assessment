import { z } from "zod";
import { parseBody } from "./parse-body.js";

const loginRequestSchema = z.strictObject({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export function parseLoginRequest(body: unknown): LoginRequest {
  return parseBody(loginRequestSchema, body);
}
