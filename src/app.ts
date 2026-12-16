import express, { type Express } from "express";
import { NotFoundError } from "./errors/not-found-error.js";
import { errorHandler } from "./middleware/error-handler.js";
import { authRouter } from "./routers/auth/auth.router.js";
import { grantsRouter } from "./routers/grants/grants.router.js";
import { healthRouter } from "./routers/health/health.router.js";
import { itemContentRouter } from "./routers/items/item-content.router.js";
import { itemsRouter } from "./routers/items/items.router.js";
import { teamsRouter } from "./routers/teams/teams.router.js";
import { usersRouter } from "./routers/users/users.router.js";

// Separate from server.ts so tests can use the app without binding a fixed port.
export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  // Before the JSON parser, so that an uploaded JSON file is kept as it is.
  app.use(itemContentRouter);
  app.use(express.json());
  app.use(healthRouter);
  app.use(authRouter);
  app.use(usersRouter);
  app.use(grantsRouter);
  app.use(itemsRouter);
  app.use(teamsRouter);
  app.use(() => {
    throw new NotFoundError("There is nothing at this path.");
  });
  app.use(errorHandler);
  return app;
}
