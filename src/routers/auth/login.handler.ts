import type { AccessTokenResource } from "../../resources/auth/access-token.js";
import type { LoginRequest } from "../../resources/auth/login-request.js";
import { checkCredentials } from "../../services/auth/check-credentials.js";
import { issueAccessToken } from "../../services/auth/issue-access-token.js";

export async function login({
  email,
  password,
}: LoginRequest): Promise<AccessTokenResource> {
  const user = await checkCredentials(email, password);
  const { expiresInSeconds, token } = await issueAccessToken(user.id);
  return {
    accessToken: token,
    expiresIn: expiresInSeconds,
    tokenType: "Bearer",
  };
}
