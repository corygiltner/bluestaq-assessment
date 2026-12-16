import type { RequestHandler, Response } from "express";
import type { User } from "../models/user/user.js";
import { InvalidTokenError } from "../errors/invalid-token-error.js";
import { PasswordChangeRequiredError } from "../errors/password-change-required-error.js";
import { verifyAccessToken } from "../services/auth/verify-access-token.js";
import { getUserById } from "../services/users/get-user-by-id.js";

// The user is read on every request, so changes to it apply immediately.
// A hosted identity provider would replace verifyAccessToken.
export const authenticate: RequestHandler = async (req, res, next) => {
  const token = /^Bearer (\S+)$/i.exec(req.get("Authorization") ?? "")?.[1];
  if (!token) {
    throw new InvalidTokenError();
  }
  const user = getUserById(await verifyAccessToken(token));
  if (!user) {
    throw new InvalidTokenError();
  }
  res.locals.caller = user;
  next();
};

// Goes after authenticate on every route except changing the password.
export const requirePermanentPassword: RequestHandler = (_req, res, next) => {
  if (getCaller(res).mustChangePassword) {
    throw new PasswordChangeRequiredError();
  }
  next();
};

export function getCaller(res: Response): User {
  const caller = res.locals.caller as undefined | User;
  if (!caller) {
    throw new Error("getCaller needs the authenticate middleware to run first");
  }
  return caller;
}
