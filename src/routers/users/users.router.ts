import { Router } from "express";
import {
  authenticate,
  getCaller,
  requirePermanentPassword,
} from "../../middleware/authenticate.js";
import { parseCreateUserRequest } from "../../resources/user/create-user-request.js";
import { createUser } from "./create-user.handler.js";
import { toUserResource } from "./to-user-resource.js";

export const usersRouter = Router();

usersRouter.post(
  "/users",
  authenticate,
  requirePermanentPassword,
  async (req, res) => {
    const body = parseCreateUserRequest(req.body);
    res.status(201).json(await createUser(getCaller(res), body));
  },
);

// authenticate has already loaded the caller, so there is nothing to fetch.
usersRouter.get(
  "/users/me",
  authenticate,
  requirePermanentPassword,
  (_req, res) => {
    res.json(toUserResource(getCaller(res)));
  },
);
