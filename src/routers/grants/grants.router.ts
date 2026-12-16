import { Router } from "express";
import {
  authenticate,
  getCaller,
  requirePermanentPassword,
} from "../../middleware/authenticate.js";
import { parseChangeGrantLevelRequest } from "../../resources/grant/change-grant-level-request.js";
import { parseCreateGrantRequest } from "../../resources/grant/create-grant-request.js";
import { revokeGrant } from "../../services/grants/revoke-grant.js";
import { changeGrantLevel } from "./change-grant-level.handler.js";
import { listItemGrants } from "./list-item-grants.handler.js";
import { shareItem } from "./share-item.handler.js";

export const grantsRouter = Router();

grantsRouter.use(
  "/items/:itemId/grants",
  authenticate,
  requirePermanentPassword,
);

grantsRouter.post("/items/:itemId/grants", (req, res) => {
  const body = parseCreateGrantRequest(req.body);
  const { grant, isNew } = shareItem(
    getCaller(res).id,
    req.params.itemId,
    body,
  );
  res.status(isNew ? 201 : 200).json(grant);
});

grantsRouter.get("/items/:itemId/grants", (req, res) => {
  res.json(listItemGrants(getCaller(res).id, req.params.itemId));
});

grantsRouter.patch("/items/:itemId/grants/:grantId", (req, res) => {
  const { grantId, itemId } = req.params;
  const body = parseChangeGrantLevelRequest(req.body);
  res.json(changeGrantLevel(getCaller(res).id, itemId, grantId, body));
});

grantsRouter.delete("/items/:itemId/grants/:grantId", (req, res) => {
  const { grantId, itemId } = req.params;
  revokeGrant(getCaller(res).id, itemId, grantId);
  res.status(204).end();
});
