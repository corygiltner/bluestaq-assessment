import { Router } from "express";
import {
  authenticate,
  getCaller,
  requirePermanentPassword,
} from "../../middleware/authenticate.js";
import { parseCreateItemRequest } from "../../resources/item/create-item-request.js";
import { parsePageQuery } from "../../resources/item/page-query.js";
import { parseUpdateItemRequest } from "../../resources/item/update-item-request.js";
import { deleteItem } from "../../services/items/delete-item.js";
import { createItem } from "./create-item.handler.js";
import { getItem } from "./get-item.handler.js";
import { listItemChildren } from "./list-item-children.handler.js";
import { listSharedItems } from "./list-shared-items.handler.js";
import { listTeamItems } from "./list-team-items.handler.js";
import { updateItem } from "./update-item.handler.js";

export const itemsRouter = Router();

itemsRouter.use(
  ["/items", "/teams/:teamId/items"],
  authenticate,
  requirePermanentPassword,
);

itemsRouter.post("/teams/:teamId/items", (req, res) => {
  const body = parseCreateItemRequest(req.body);
  res.status(201).json(createItem(getCaller(res).id, req.params.teamId, body));
});

itemsRouter.get("/teams/:teamId/items", (req, res) => {
  const page = parsePageQuery(req.query);
  res.json(listTeamItems(getCaller(res).id, req.params.teamId, page));
});

// Before /items/:itemId, which would take the name for an ID.
itemsRouter.get("/items/shared-with-me", (req, res) => {
  const page = parsePageQuery(req.query);
  res.json(listSharedItems(getCaller(res).id, page));
});

itemsRouter.get("/items/:itemId", (req, res) => {
  res.json(getItem(getCaller(res).id, req.params.itemId));
});

itemsRouter.patch("/items/:itemId", (req, res) => {
  const body = parseUpdateItemRequest(req.body);
  res.json(updateItem(getCaller(res).id, req.params.itemId, body));
});

itemsRouter.delete("/items/:itemId", async (req, res) => {
  await deleteItem(getCaller(res).id, req.params.itemId);
  res.status(204).end();
});

itemsRouter.get("/items/:itemId/children", (req, res) => {
  const page = parsePageQuery(req.query);
  res.json(listItemChildren(getCaller(res).id, req.params.itemId, page));
});
