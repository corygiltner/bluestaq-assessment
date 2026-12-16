import { beforeEach, describe, expect, it, vi } from "vitest";
import { type Db, getDb, openDb } from "../../../src/data/client.js";
import { runMigrations } from "../../../src/data/migrate.js";
import { createUser } from "../../../src/services/users/create-user.js";
import { getUserByEmail } from "../../../src/services/users/get-user-by-email.js";
import { getUserById } from "../../../src/services/users/get-user-by-id.js";
import { getUserCredentials } from "../../../src/services/users/get-user-credentials.js";
import { replacePassword } from "../../../src/services/users/replace-password.js";

vi.mock(import("../../../src/data/client.js"), async (importOriginal) => ({
  ...(await importOriginal()),
  getDb: vi.fn<() => Db>(),
}));

const sam = {
  displayName: "Sam",
  email: "Sam@Example.com",
  mustChangePassword: true,
  passwordHash: "temporary-hash",
};

describe("user services", () => {
  beforeEach(() => {
    const db = openDb(":memory:");
    runMigrations(db);
    vi.mocked(getDb).mockReturnValue(db);
  });

  it("creates a user with a UUID v7 ID who is not an account admin", () => {
    const user = createUser(sam);

    expect(user).toEqual({
      createdAt: expect.any(Date) as Date,
      displayName: "Sam",
      email: "Sam@Example.com",
      id: expect.any(String) as string,
      isAccountAdmin: false,
      mustChangePassword: true,
      updatedAt: expect.any(Date) as Date,
    });
    expect(user.id).toMatch(
      /^[\da-f]{8}-[\da-f]{4}-7[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/,
    );
    expect(getUserById(user.id)).toEqual(user);
  });

  it("finds a user by email in any case and keeps the case as entered", () => {
    createUser(sam);

    expect(getUserByEmail("sAM@example.COM")?.email).toBe("Sam@Example.com");
  });

  it("returns undefined when there is no such user", () => {
    expect(getUserByEmail("nobody@example.com")).toBeUndefined();
    expect(getUserById("missing")).toBeUndefined();
    expect(getUserCredentials("missing")).toBeUndefined();
    expect(replacePassword("missing", "hash")).toBeUndefined();
  });

  it("returns the password hash only as credentials", () => {
    const user = createUser(sam);

    expect(getUserCredentials(user.id)).toEqual({
      passwordHash: "temporary-hash",
      userId: user.id,
    });
    for (const found of [
      user,
      getUserById(user.id),
      getUserByEmail(user.email),
      replacePassword(user.id, "new-hash"),
    ]) {
      expect(found).toBeDefined();
      expect(found).not.toHaveProperty("passwordHash");
    }
  });

  it("rejects an email that differs only by case", () => {
    createUser(sam);

    expect(() => createUser({ ...sam, email: "sam@example.com" })).toThrow();
    expect(getUserByEmail("sam@example.com")?.email).toBe("Sam@Example.com");
  });

  it("replaces a password, lifts the restriction and updates the timestamp", () => {
    vi.useFakeTimers({ now: new Date("2026-01-01T00:00:00Z") });
    try {
      const user = createUser(sam);
      vi.setSystemTime(new Date("2026-01-02T00:00:00Z"));

      expect(replacePassword(user.id, "new-hash")).toEqual({
        ...user,
        mustChangePassword: false,
        updatedAt: new Date("2026-01-02T00:00:00Z"),
      });
      expect(getUserCredentials(user.id)?.passwordHash).toBe("new-hash");
    } finally {
      vi.useRealTimers();
    }
  });
});
