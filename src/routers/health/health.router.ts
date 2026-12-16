import { Router } from "express";
import { getHealth } from "./health.handler.js";

export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  res.json(getHealth());
});
