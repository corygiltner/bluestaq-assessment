import { readFile } from "node:fs/promises";
import { getContentPath } from "./get-content-path.js";

// Returns undefined when there is no content with this key.
export async function readContent(key: string): Promise<Buffer | undefined> {
  try {
    return await readFile(getContentPath(key));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}
