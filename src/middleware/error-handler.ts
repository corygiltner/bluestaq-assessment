import type { ErrorRequestHandler } from "express";
import { STATUS_CODES } from "node:http";
import {
  AppError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  PasswordChangeRequiredError,
  UnauthorizedError,
} from "../errors/errors.js";

interface Problem {
  detail?: string;
  status: number;
  title: string;
  type: string;
}

function getStatus(error: unknown): number {
  if (error instanceof BadRequestError) return 400;
  if (error instanceof UnauthorizedError) return 401;
  if (error instanceof ForbiddenError) return 403;
  if (error instanceof NotFoundError) return 404;
  if (error instanceof ConflictError) return 409;
  // Client errors raised by Express itself, such as malformed JSON.
  if (
    error instanceof Error &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status >= 400 &&
    error.status < 500
  ) {
    return error.status;
  }
  return 500;
}

// Express recognises an error handler by its four parameters.
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const status = getStatus(error);
  const problem: Problem = {
    status,
    title: STATUS_CODES[status] ?? "Error",
    type:
      error instanceof PasswordChangeRequiredError
        ? "/problems/password-change-required"
        : "about:blank",
  };
  // Only our own messages are written for callers; others could leak details.
  if (error instanceof AppError) {
    problem.detail = error.message;
  }
  if (status === 401) {
    res.set("WWW-Authenticate", "Bearer");
  }
  if (status === 500) {
    console.error(error);
  }
  res.status(status).type("application/problem+json").json(problem);
};
