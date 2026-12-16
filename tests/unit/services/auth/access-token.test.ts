import { SignJWT, UnsecuredJWT } from "jose";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InvalidTokenError } from "../../../../src/errors/invalid-token-error.js";
import { issueAccessToken } from "../../../../src/services/auth/issue-access-token.js";
import { verifyAccessToken } from "../../../../src/services/auth/verify-access-token.js";

describe("access tokens", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("identifies the user it was issued to", async () => {
    const { token } = await issueAccessToken("user-1");

    expect(await verifyAccessToken(token)).toBe("user-1");
  });

  it("is rejected after an hour", async () => {
    vi.useFakeTimers({ now: new Date("2026-01-01T00:00:00Z") });
    const { token } = await issueAccessToken("user-1");

    vi.setSystemTime(new Date("2026-01-01T00:59:59Z"));
    expect(await verifyAccessToken(token)).toBe("user-1");

    vi.setSystemTime(new Date("2026-01-01T01:00:00Z"));
    await expect(verifyAccessToken(token)).rejects.toThrow(InvalidTokenError);
  });

  it("is rejected when signed with another secret", async () => {
    const token = await new SignJWT()
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("user-1")
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode("another-secret-of-at-least-32-chars"));

    await expect(verifyAccessToken(token)).rejects.toThrow(InvalidTokenError);
  });

  it("is rejected when unsigned or malformed", async () => {
    const unsigned = new UnsecuredJWT()
      .setSubject("user-1")
      .setExpirationTime("1h")
      .encode();

    await expect(verifyAccessToken(unsigned)).rejects.toThrow(
      InvalidTokenError,
    );
    await expect(verifyAccessToken("nonsense")).rejects.toThrow(
      InvalidTokenError,
    );
  });
});
