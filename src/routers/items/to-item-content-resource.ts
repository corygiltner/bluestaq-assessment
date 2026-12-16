import { MIMEType } from "node:util";
import type { ItemContent } from "../../models/item/item-content.js";
import type { ItemContentResource } from "../../resources/item/item-content.js";

// Images that cannot carry scripts, unlike SVG. Anything else is a download,
// so that an uploaded file cannot run code in a reader's browser.
const inlineTypes = new Set([
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

// The file name encoding of RFC 8187, which allows any character in a name.
function encodeFileName(name: string): string {
  return encodeURIComponent(name.toWellFormed()).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function toItemContentResource({
  bytes,
  contentType,
  name,
}: ItemContent): ItemContentResource {
  const disposition = inlineTypes.has(new MIMEType(contentType).essence)
    ? "inline"
    : "attachment";
  return {
    body: bytes,
    headers: {
      "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeFileName(name)}`,
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
    },
  };
}
