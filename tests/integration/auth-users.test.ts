import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../src/app.js";
import { type Db, getDb, openDb } from "../../src/data/client.js";
import { runMigrations } from "../../src/data/migrate.js";
import { seedAccountAdmin } from "../../src/services/users/seed-account-admin.js";

vi.mock(import("../../src/data/client.js"), async (importOriginal) => ({
  ...(await importOriginal()),
  getDb: vi.fn<() => Db>(),
}));

const admin = { email: "admin@example.com", password: "admin-password-1" };
const sam = {
  displayName: "Sam",
  email: "Sam@Example.com",
  temporaryPassword: "temporary-password",
};
const newPassword = "a-password-sam-chose";

const app = createApp();

async function logIn(email: string, password: string): Promise<string> {
  const response = await request(app)
    .post("/auth/login")
    .send({ email, password });
  expect(response.status).toBe(200);
  return (response.body as { accessToken: string }).accessToken;
}

async function createSam(): Promise<request.Response> {
  return request(app)
    .post("/users")
    .auth(await logIn(admin.email, admin.password), { type: "bearer" })
    .send(sam);
}

async function changePassword(
  token: string,
  currentPassword: string,
  replacement: string,
): Promise<request.Response> {
  return request(app)
    .post("/auth/change-password")
    .auth(token, { type: "bearer" })
    .send({ currentPassword, newPassword: replacement });
}

function expectProblem(response: request.Response, status: number): void {
  expect(response.status).toBe(status);
  expect(response.type).toBe("application/problem+json");
  expect(response.body).toMatchObject({ status, type: "about:blank" });
}

beforeEach(async () => {
  const db = openDb(":memory:");
  runMigrations(db);
  vi.mocked(getDb).mockReturnValue(db);
  await seedAccountAdmin(admin.email, admin.password);
});

describe("POST /auth/login", () => {
  it("returns a token that works on GET /users/me", async () => {
    const login = await request(app).post("/auth/login").send(admin);
    expect(login.status).toBe(200);
    expect(login.body).toEqual({
      accessToken: expect.any(String) as string,
      expiresIn: 3600,
      tokenType: "Bearer",
    });

    const me = await request(app)
      .get("/users/me")
      .auth((login.body as { accessToken: string }).accessToken, {
        type: "bearer",
      });
    expect(me.status).toBe(200);
    expect(me.body).toEqual({
      createdAt: expect.any(String) as string,
      displayName: "Account admin",
      email: admin.email,
      id: expect.any(String) as string,
      isAccountAdmin: true,
      mustChangePassword: false,
    });
  });

  it("answers a wrong password and an unknown email the same way", async () => {
    const wrongPassword = await request(app)
      .post("/auth/login")
      .send({ ...admin, password: "wrong" });
    const unknownEmail = await request(app)
      .post("/auth/login")
      .send({ ...admin, email: "nobody@example.com" });

    expectProblem(wrongPassword, 401);
    expectProblem(unknownEmail, 401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it("rejects an invalid or malformed body", async () => {
    expectProblem(await request(app).post("/auth/login"), 400);
    expectProblem(
      await request(app)
        .post("/auth/login")
        .type("application/json")
        .send("{not json"),
      400,
    );
  });
});

describe("authentication", () => {
  it.each(["/users/me", "/users", "/auth/change-password"])(
    "rejects %s without a valid token",
    async (path) => {
      const method = path === "/users/me" ? "get" : "post";

      const missing = await request(app)[method](path);
      expectProblem(missing, 401);
      expect(missing.get("WWW-Authenticate")).toBe("Bearer");
      expectProblem(
        await request(app)[method](path).auth("bad", { type: "bearer" }),
        401,
      );
    },
  );
});

describe("POST /users", () => {
  it("creates a user and never returns the password or its hash", async () => {
    const response = await createSam();

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      createdAt: expect.any(String) as string,
      displayName: sam.displayName,
      email: sam.email,
      id: expect.stringMatching(/^[\da-f]{8}-[\da-f]{4}-7/) as string,
      isAccountAdmin: false,
      mustChangePassword: true,
    });
    expect(response.text).not.toContain(sam.temporaryPassword);
    expect(response.text).not.toContain("argon2");
  });

  it("rejects an email already in use, ignoring case", async () => {
    await createSam();
    const response = await request(app)
      .post("/users")
      .auth(await logIn(admin.email, admin.password), { type: "bearer" })
      .send({ ...sam, email: sam.email.toLowerCase() });

    expectProblem(response, 409);
  });

  it("rejects a caller who is not the account admin", async () => {
    await createSam();
    const token = await logIn(sam.email, sam.temporaryPassword);
    await changePassword(token, sam.temporaryPassword, newPassword);

    const response = await request(app)
      .post("/users")
      .auth(token, { type: "bearer" })
      .send({ ...sam, email: "other@example.com" });

    expectProblem(response, 403);
  });

  it("rejects a short password and an attempt to create an admin", async () => {
    const token = await logIn(admin.email, admin.password);
    for (const invalid of [
      { ...sam, temporaryPassword: "11-chars-pw" },
      { ...sam, isAccountAdmin: true },
    ]) {
      const response = await request(app)
        .post("/users")
        .auth(token, { type: "bearer" })
        .send(invalid);
      expectProblem(response, 400);
      expect(response.text).not.toContain(sam.temporaryPassword);
      expect(response.text).not.toContain("11-chars-pw");
    }
  });
});

describe("temporary passwords", () => {
  it("block everything until replaced, then stop working", async () => {
    await createSam();
    const token = await logIn(sam.email, sam.temporaryPassword);
    const getMe = async () =>
      request(app).get("/users/me").auth(token, { type: "bearer" });

    const blocked = await getMe();
    expect(blocked.status).toBe(403);
    expect(blocked.body).toMatchObject({
      type: "/problems/password-change-required",
    });

    expect(
      (await changePassword(token, sam.temporaryPassword, newPassword)).status,
    ).toBe(204);
    expect((await getMe()).status).toBe(200);

    expectProblem(
      await request(app)
        .post("/auth/login")
        .send({ email: sam.email, password: sam.temporaryPassword }),
      401,
    );
    await logIn(sam.email, newPassword);
  });

  it("stay in force after a rejected change", async () => {
    await createSam();
    const token = await logIn(sam.email, sam.temporaryPassword);

    expectProblem(await changePassword(token, "wrong", newPassword), 400);
    expectProblem(
      await changePassword(token, sam.temporaryPassword, sam.temporaryPassword),
      400,
    );
    const me = await request(app)
      .get("/users/me")
      .auth(token, { type: "bearer" });
    expect(me.status).toBe(403);
  });
});

describe("unknown paths", () => {
  it("return a 404 problem", async () => {
    expectProblem(await request(app).get("/nothing-here"), 404);
  });
});
