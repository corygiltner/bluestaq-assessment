import { rm } from "node:fs/promises";
import { getContentPath } from "./get-content-path.js";

// Called once the database no longer points at the content. A failure only
// leaves an unused file behind, so it is logged and the request still succeeds.
export async function deleteContent(key: string): Promise<void> {
  try {
    await rm(getContentPath(key), { force: true });
  } catch (error) {
    console.error(`Could not delete content ${key}`, error);
  }
}
