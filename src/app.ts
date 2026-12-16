import express, { type Express } from "express";
import { healthRouter } from "./routers/health/health.router.js";

// Separate from server.ts so tests can use the app without binding a fixed port.
export function createApp(): Express {
  const app = express();
  app.use(healthRouter);
  return app;
}
