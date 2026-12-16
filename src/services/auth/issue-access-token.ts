import { SignJWT } from "jose";
import type { AccessToken } from "../../models/auth/access-token.js";
import { getConfig } from "../../config.js";

const lifetimeSeconds = 3600;

// Carries identity only. Roles and access are read from the database.
export async function issueAccessToken(userId: string): Promise<AccessToken> {
  const token = await new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${lifetimeSeconds}s`)
    .sign(new TextEncoder().encode(getConfig().JWT_SECRET));
  return { expiresInSeconds: lifetimeSeconds, token };
}
