import type { ItemContent } from "../../models/item/item-content.js";
import { readContent } from "../../data/content/read-content.js";
import { ContentNotFoundError } from "../../errors/content-not-found-error.js";
import { getContentKey } from "./get-content-key.js";
import { requireDocument } from "./require-document.js";

export async function getItemContent(
  callerId: string,
  itemId: string,
): Promise<ItemContent> {
  let previousKey: string | undefined;
  for (;;) {
    const { contentType, name } = requireDocument(callerId, itemId, "read");
    const key = getContentKey(itemId);
    if (key === null || contentType === null) {
      throw new ContentNotFoundError();
    }
    if (key === previousKey) {
      throw new Error(
        `The content of item ${itemId} is missing from the store`,
      );
    }
    const bytes = await readContent(key);
    if (bytes) {
      return { bytes, contentType, name };
    }
    // A save may have replaced the file since the key was read: look again.
    previousKey = key;
  }
}
