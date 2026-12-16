import { Router } from "express";
import { authenticate, getCaller } from "../../middleware/authenticate.js";
import { parseChangePasswordRequest } from "../../resources/auth/change-password-request.js";
import { parseLoginRequest } from "../../resources/auth/login-request.js";
import { changePassword } from "../../services/auth/change-password.js";
import { login } from "./login.handler.js";

export const authRouter = Router();

authRouter.post("/auth/login", async (req, res) => {
  res
    .set("Cache-Control", "no-store")
    .json(await login(parseLoginRequest(req.body)));
});

authRouter.post("/auth/change-password", authenticate, async (req, res) => {
  const body = parseChangePasswordRequest(req.body);
  await changePassword(
    getCaller(res).id,
    body.currentPassword,
    body.newPassword,
  );
  res.status(204).end();
});
