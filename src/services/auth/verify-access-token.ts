import { errors, jwtVerify } from "jose";
import { getConfig } from "../../config.js";
import { InvalidTokenError } from "../../errors/invalid-token-error.js";

// Returns the ID of the user the token was issued to.
export async function verifyAccessToken(token: string): Promise<string> {
  const secret = new TextEncoder().encode(getConfig().JWT_SECRET);
  try {
    const { payload } = await jwtVerify<{ sub: string }>(token, secret, {
      algorithms: ["HS256"],
      requiredClaims: ["exp", "sub"],
    });
    return payload.sub;
  } catch (error) {
    if (error instanceof errors.JOSEError) {
      throw new InvalidTokenError();
    }
    throw error;
  }
}
