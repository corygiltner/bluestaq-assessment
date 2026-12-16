import { describe, expect, it } from "vitest";
import { hashPassword } from "../../../../src/services/auth/hash-password.js";
import { verifyPassword } from "../../../../src/services/auth/verify-password.js";

describe("password hashing", () => {
  it("verifies the right password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct horse battery");

    expect(hash).toMatch(/^\$argon2id\$/);
    expect(await verifyPassword("correct horse battery", hash)).toBe(true);
    expect(await verifyPassword("wrong horse battery", hash)).toBe(false);
  });
});
