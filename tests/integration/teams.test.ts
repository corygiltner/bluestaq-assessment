import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "../../src/models/user/user.js";
import type { TeamListResource } from "../../src/resources/team/team-list.js";
import type { TeamWithMembersResource } from "../../src/resources/team/team-with-members.js";
import type { TeamResource } from "../../src/resources/team/team.js";
import { createApp } from "../../src/app.js";
import { type Db, getDb, openDb } from "../../src/data/client.js";
import { runMigrations } from "../../src/data/migrate.js";
import { issueAccessToken } from "../../src/services/auth/issue-access-token.js";
import { createUser } from "../../src/services/users/create-user.js";

vi.mock(import("../../src/data/client.js"), async (importOriginal) => ({
  ...(await importOriginal()),
  getDb: vi.fn<() => Db>(),
}));

const app = createApp();

interface Caller extends User {
  token: string;
}

type Method = "delete" | "get" | "patch" | "post";

async function addCaller(
  name: string,
  options: { isAccountAdmin?: boolean; mustChangePassword?: boolean } = {},
): Promise<Caller> {
  const user = createUser({
    displayName: name,
    email: `${name}@example.com`,
    mustChangePassword: false,
    passwordHash: "unused",
    ...options,
  });
  return { ...user, token: (await issueAccessToken(user.id)).token };
}

async function send(
  caller: Caller,
  method: Method,
  path: string,
  body?: object,
): Promise<request.Response> {
  const pending = request(app)[method](path);
  return pending.auth(caller.token, { type: "bearer" }).send(body);
}

function expectProblem(response: request.Response, status: number): void {
  expect(response.status).toBe(status);
  expect(response.type).toBe("application/problem+json");
}

let root: Caller;
let alice: Caller;
let bob: Caller;
let carol: Caller;

async function createTeam(name: string, admin: Caller): Promise<string> {
  const response = await send(root, "post", "/teams", {
    adminEmail: admin.email,
    name,
  });
  expect(response.status).toBe(201);
  return (response.body as TeamResource).id;
}

beforeEach(async () => {
  const db = openDb(":memory:");
  runMigrations(db);
  vi.mocked(getDb).mockReturnValue(db);
  root = await addCaller("root", { isAccountAdmin: true });
  alice = await addCaller("alice");
  bob = await addCaller("bob");
  carol = await addCaller("carol");
});

describe("access to /teams", () => {
  it("needs a token and a permanent password", async () => {
    expectProblem(await request(app).get("/teams"), 401);
    const dave = await addCaller("dave", { mustChangePassword: true });
    expectProblem(await send(dave, "get", "/teams"), 403);
  });
});

describe("POST /teams", () => {
  it("creates a team whose first admin can manage it", async () => {
    const response = await send(root, "post", "/teams", {
      adminEmail: "ALICE@example.com",
      name: "Red",
    });
    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      createdAt: expect.any(String) as string,
      id: expect.stringMatching(/^[\da-f]{8}-[\da-f]{4}-7/) as string,
      name: "Red",
    });

    const { id } = response.body as TeamResource;
    const added = await send(alice, "post", `/teams/${id}/members`, {
      email: bob.email,
      role: "member",
    });
    expect(added.status).toBe(201);
    expect(added.body).toEqual({
      displayName: "bob",
      email: bob.email,
      role: "member",
      userId: bob.id,
    });
  });

  it("is refused to anyone but the account admin", async () => {
    const body = { adminEmail: alice.email, name: "Red" };

    expectProblem(await send(alice, "post", "/teams", body), 403);
  });

  it("rejects an unknown admin and an invalid body", async () => {
    const unknown = { adminEmail: "nobody@example.com", name: "Red" };

    expectProblem(await send(root, "post", "/teams", unknown), 400);
    expectProblem(await send(root, "post", "/teams", { name: "" }), 400);
  });
});

describe("GET /teams", () => {
  it("lists only the caller's teams, with their role", async () => {
    const red = await createTeam("Red", alice);
    const blue = await createTeam("Blue", bob);
    await send(bob, "post", `/teams/${blue}/members`, {
      email: alice.email,
      role: "member",
    });
    await createTeam("Green", carol);

    const { teams } = (await send(alice, "get", "/teams"))
      .body as TeamListResource;
    expect(teams.map(({ id, role }) => ({ id, role }))).toEqual([
      { id: red, role: "admin" },
      { id: blue, role: "member" },
    ]);
    expect((await send(root, "get", "/teams")).body).toEqual({ teams: [] });
  });
});

describe("a team", () => {
  let team: string;

  beforeEach(async () => {
    team = `/teams/${await createTeam("Red", alice)}`;
    await send(alice, "post", `${team}/members`, {
      email: bob.email,
      role: "member",
    });
  });

  it("shows its roster to a member", async () => {
    const response = await send(bob, "get", team);

    expect(response.status).toBe(200);
    expect((response.body as TeamWithMembersResource).members).toEqual([
      {
        displayName: "alice",
        email: alice.email,
        role: "admin",
        userId: alice.id,
      },
      {
        displayName: "bob",
        email: bob.email,
        role: "member",
        userId: bob.id,
      },
    ]);
  });

  it("looks the same as a missing team to anyone outside it", async () => {
    const missing = await send(carol, "get", "/teams/missing");
    expectProblem(missing, 404);
    const newMember = { email: carol.email, role: "admin" };

    for (const outsider of [carol, root]) {
      const responses = [
        await send(outsider, "get", team),
        await send(outsider, "post", `${team}/members`, newMember),
        await send(outsider, "patch", `${team}/members/${bob.id}`, {
          role: "admin",
        }),
        await send(outsider, "delete", `${team}/members/${bob.id}`),
      ];
      for (const response of responses) {
        expectProblem(response, 404);
        expect(response.body).toEqual(missing.body);
      }
    }
  });

  it("cannot be managed by a plain member", async () => {
    const responses = [
      await send(bob, "post", `${team}/members`, {
        email: carol.email,
        role: "member",
      }),
      await send(bob, "patch", `${team}/members/${bob.id}`, { role: "admin" }),
      await send(bob, "delete", `${team}/members/${alice.id}`),
    ];
    for (const response of responses) {
      expectProblem(response, 403);
    }
  });

  it("rejects unknown emails, existing members and unknown roles", async () => {
    const add = async (email: string, role: string) =>
      send(alice, "post", `${team}/members`, { email, role });

    expectProblem(await add("nobody@example.com", "member"), 400);
    expectProblem(await add(bob.email, "admin"), 409);
    expectProblem(await add(carol.email, "owner"), 400);
  });

  it("accepts the account admin as a member", async () => {
    await send(alice, "post", `${team}/members`, {
      email: root.email,
      role: "member",
    });

    expect((await send(root, "get", team)).status).toBe(200);
  });

  it("cuts off a removed member at once, with the same token", async () => {
    expect((await send(bob, "get", team)).status).toBe(200);
    const removal = await send(alice, "delete", `${team}/members/${bob.id}`);
    expect(removal.status).toBe(204);

    expectProblem(await send(bob, "get", team), 404);
    expectProblem(
      await send(alice, "delete", `${team}/members/${bob.id}`),
      404,
    );
  });

  it("keeps its last admin until another is named", async () => {
    const self = `${team}/members/${alice.id}`;
    expectProblem(await send(alice, "delete", self), 409);
    expectProblem(await send(alice, "patch", self, { role: "member" }), 409);

    const promoted = await send(alice, "patch", `${team}/members/${bob.id}`, {
      role: "admin",
    });
    expect(promoted.status).toBe(200);
    expect(promoted.body).toMatchObject({ role: "admin", userId: bob.id });

    expect((await send(alice, "delete", self)).status).toBe(204);
    expectProblem(await send(alice, "get", team), 404);
  });
});
