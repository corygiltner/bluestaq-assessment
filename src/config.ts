import { z } from "zod";

// A variable left blank in .env counts as not set.
const blankAsUnset = (value: unknown) => (value === "" ? undefined : value);

const configSchema = z.object({
  ACCOUNT_ADMIN_EMAIL: z.preprocess(
    blankAsUnset,
    z.email().max(254).optional(),
  ),
  ACCOUNT_ADMIN_PASSWORD: z.preprocess(
    blankAsUnset,
    z.string().min(12).max(128).optional(),
  ),
  // HS256 needs a key of at least 256 bits.
  JWT_SECRET: z.string().min(32),
  PORT: z.preprocess(
    blankAsUnset,
    z.coerce.number().int().min(0).max(65535).default(3000),
  ),
});

export type Config = z.infer<typeof configSchema>;

export function getConfig(): Config {
  const result = configSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(
      `The environment is not valid. See .env.example.\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}
