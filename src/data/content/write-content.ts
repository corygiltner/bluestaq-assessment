import { randomUUIDv7 } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { getContentPath } from "./get-content-path.js";

// Returns the key to read the content back with. The file is flushed to disk
// first, so the database never points at content that could still be lost.
export async function writeContent(bytes: Buffer): Promise<string> {
  const key = randomUUIDv7();
  await mkdir(getContentPath(), { recursive: true });
  await writeFile(getContentPath(key), bytes, { flag: "wx", flush: true });
  return key;
}
