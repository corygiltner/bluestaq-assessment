import { raw, Router } from "express";
import {
  authenticate,
  getCaller,
  requirePermanentPassword,
} from "../../middleware/authenticate.js";
import { parseContentType } from "../../resources/item/content-type.js";
import { requireDocument } from "../../services/items/require-document.js";
import { getItemContent } from "./get-item-content.handler.js";
import { replaceItemContent } from "./replace-item-content.handler.js";

const maxContentBytes = 10 * 1024 * 1024;

export const itemContentRouter = Router();

itemContentRouter.use(
  "/items/:itemId/content",
  authenticate,
  requirePermanentPassword,
);

itemContentRouter.get("/items/:itemId/content", async (req, res) => {
  const { body, headers } = await getItemContent(
    getCaller(res).id,
    req.params.itemId,
  );
  // Not res.set, which would add a charset to the type that was uploaded.
  res.setHeaders(new Map(Object.entries(headers)));
  res.send(body);
});

itemContentRouter.put(
  "/items/:itemId/content",
  // Before the body is read, so only those with access can send a large file.
  (req, res, next) => {
    requireDocument(getCaller(res).id, req.params.itemId, "update");
    parseContentType(req.get("Content-Type"));
    next();
  },
  raw({ limit: maxContentBytes, type: () => true }),
  async (req, res) => {
    // There is no buffer when the request has no body: an empty file.
    const bytes = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const contentType = parseContentType(req.get("Content-Type"));
    res.json(
      await replaceItemContent(
        getCaller(res).id,
        req.params.itemId,
        contentType,
        bytes,
      ),
    );
  },
);
