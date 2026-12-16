import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "../../src/models/user/user.js";
import type { GrantListResource } from "../../src/resources/grant/grant-list.js";
import type { GrantResource } from "../../src/resources/grant/grant.js";
import type { ItemPageResource } from "../../src/resources/item/item-page.js";
import type { ItemResource } from "../../src/resources/item/item.js";
import { createApp } from "../../src/app.js";
import { type Db, getDb, openDb } from "../../src/data/client.js";
import { runMigrations } from "../../src/data/migrate.js";
import { grants } from "../../src/data/tables/grants.js";
import { issueAccessToken } from "../../src/services/auth/issue-access-token.js";
import { addTeamMember } from "../../src/services/teams/add-team-member.js";
import { createTeam } from "../../src/services/teams/create-team.js";
import { createUser } from "../../src/services/users/create-user.js";

vi.mock(import("../../src/data/client.js"), async (importOriginal) => ({
  ...(await importOriginal()),
  getDb: vi.fn<() => Db>(),
}));

const app = createApp();
const missingId = "01900000-0000-7000-8000-000000000000";

interface Caller extends User {
  token: string;
}

type Method = "delete" | "get" | "patch" | "post";

async function addCaller(name: string): Promise<Caller> {
  const user = createUser({
    displayName: name,
    email: `${name}@example.com`,
    isAccountAdmin: name === "root",
    mustChangePassword: false,
    passwordHash: "unused",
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

async function upload(caller: Caller, id: string): Promise<number> {
  const response = await request(app)
    .put(`/items/${id}/content`)
    .auth(caller.token, { type: "bearer" })
    .set("Content-Type", "text/plain")
    .send("text");
  return response.status;
}

async function statusOf(
  caller: Caller,
  method: Method,
  path: string,
  body?: object,
): Promise<number> {
  return (await send(caller, method, path, body)).status;
}

function expectProblem(response: request.Response, status: number): void {
  expect(response.status).toBe(status);
  expect(response.type).toBe("application/problem+json");
}

// Alice is the admin of Red and Bob a member of it. Carol is the admin of Blue
// and Dave a member of it. Root has an account and no team.
let root: Caller;
let alice: Caller;
let bob: Caller;
let carol: Caller;
let dave: Caller;
let red: string;
let blue: string;
let contentPath: string;
let db: Db;

async function create(
  caller: Caller,
  parentId: null | string = null,
  type = "document",
): Promise<ItemResource> {
  const body = { name: "item", parentId, type };
  const response = await send(caller, "post", `/teams/${red}/items`, body);
  expect(response.status).toBe(201);
  return response.body as ItemResource;
}

function toUser({ email }: User): object {
  return { email, type: "user" };
}

function toTeam(teamId: string): object {
  return { teamId, type: "team" };
}

async function share(
  itemId: string,
  grantee: object,
  level: string,
  status = 201,
): Promise<GrantResource> {
  const body = { grantee, level };
  const response = await send(alice, "post", `/items/${itemId}/grants`, body);
  expect(response.status).toBe(status);
  return response.body as GrantResource;
}

async function listGrants(itemId: string): Promise<GrantResource[]> {
  const response = await send(alice, "get", `/items/${itemId}/grants`);
  expect(response.status).toBe(200);
  return (response.body as GrantListResource).grants;
}

beforeEach(async () => {
  contentPath = await mkdtemp(join(tmpdir(), "notes-"));
  vi.stubEnv("CONTENT_PATH", contentPath);
  db = openDb(":memory:");
  runMigrations(db);
  vi.mocked(getDb).mockReturnValue(db);
  root = await addCaller("root");
  alice = await addCaller("alice");
  bob = await addCaller("bob");
  carol = await addCaller("carol");
  dave = await addCaller("dave");
  red = createTeam(root, "Red", alice.email).id;
  blue = createTeam(root, "Blue", carol.email).id;
  addTeamMember(alice.id, red, bob.email, "member");
  addTeamMember(carol.id, blue, dave.email, "member");
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(contentPath, { recursive: true });
});

describe("what each level allows", () => {
  it.each(["read", "comment"])("%s allows reading only", async (level) => {
    const top = await create(alice);
    const { id } = await create(alice, top.id);
    expect(await upload(alice, id)).toBe(200);
    await share(top.id, toUser(carol), level);

    for (const path of ["", "/children", "/content"]) {
      expect(await statusOf(carol, "get", `/items/${id}${path}`)).toBe(200);
    }
    expect(await upload(carol, id)).toBe(403);
    expectProblem(
      await send(carol, "patch", `/items/${id}`, { name: "Mine" }),
      403,
    );
    expectProblem(await send(carol, "delete", `/items/${id}`), 403);
    const child = { name: "Mine", parentId: id, type: "folder" };
    expectProblem(await send(carol, "post", `/teams/${red}/items`, child), 403);
  });

  it("edit allows contributing, but not moving, deleting or sharing", async () => {
    const top = await create(alice);
    const other = await create(alice, top.id);
    await share(top.id, toUser(carol), "edit");

    const own = await create(carol, top.id);
    expect(own).toMatchObject({ createdBy: carol.id, teamId: red });
    expect(await upload(carol, own.id)).toBe(200);
    expect(
      await statusOf(carol, "patch", `/items/${top.id}`, { name: "New" }),
    ).toBe(200);

    const grant = { grantee: toUser(dave), level: "read" };
    for (const { id } of [top, own]) {
      for (const parentId of [null, other.id]) {
        const body = { name: "Moved", parentId };
        expectProblem(await send(carol, "patch", `/items/${id}`, body), 403);
      }
      expectProblem(await send(carol, "delete", `/items/${id}`), 403);
      expectProblem(await send(carol, "get", `/items/${id}/grants`), 403);
      expectProblem(
        await send(carol, "post", `/items/${id}/grants`, grant),
        403,
      );
    }
    const unmoved = await send(alice, "get", `/items/${own.id}`);
    expect(unmoved.body).toMatchObject({ name: "item", parentId: top.id });
  });
});

describe("creating an item from outside the team", () => {
  it("is hidden unless the parent is shared and in that team", async () => {
    const shared = await create(alice);
    const hidden = await create(alice);
    await share(shared.id, toUser(carol), "edit");
    const path = `/teams/${red}/items`;
    const item = { name: "Mine", type: "folder" };

    expectProblem(await send(carol, "post", path, item), 404);
    expectProblem(await send(carol, "get", path), 404);
    const refused = await send(carol, "post", path, {
      ...item,
      parentId: hidden.id,
    });
    const missing = await send(carol, "post", path, {
      ...item,
      parentId: missingId,
    });
    expectProblem(refused, 404);
    expect(refused.body).toEqual(missing.body);
    // A parent of Red named under another team.
    const body = { ...item, parentId: shared.id };
    expectProblem(
      await send(carol, "post", `/teams/${missingId}/items`, body),
      404,
    );
    expectProblem(await send(carol, "post", `/teams/${blue}/items`, body), 400);
  });
});

describe("shared access", () => {
  it("reaches items at any depth, and ends as soon as it is revoked", async () => {
    const top = await create(alice);
    const middle = await create(alice, top.id, "folder");
    const leaf = await create(alice, middle.id);
    const { id } = await share(middle.id, toUser(carol), "read");

    expect(await statusOf(carol, "get", `/items/${leaf.id}`)).toBe(200);
    expect(await statusOf(carol, "get", `/items/${top.id}`)).toBe(404);

    const grant = `/items/${middle.id}/grants/${id}`;
    expect(await statusOf(alice, "delete", grant)).toBe(204);
    expect(await statusOf(carol, "get", `/items/${leaf.id}`)).toBe(404);
    expectProblem(await send(alice, "delete", grant), 404);
  });

  it("follows an item into and out of a shared one", async () => {
    const folder = await create(alice, null, "folder");
    const { id } = await create(alice);
    await share(folder.id, toUser(carol), "read");

    for (const [parentId, status] of [
      [folder.id, 200],
      [null, 404],
    ] as const) {
      expect(await statusOf(bob, "patch", `/items/${id}`, { parentId })).toBe(
        200,
      );
      expect(await statusOf(carol, "get", `/items/${id}`)).toBe(status);
    }
  });

  it("through a team lasts only while the user is in it", async () => {
    const { id } = await create(alice);
    await share(id, toTeam(blue), "edit");
    expect(await upload(dave, id)).toBe(200);

    const member = `/teams/${blue}/members/${dave.id}`;
    expect(await statusOf(carol, "delete", member)).toBe(204);
    expect(await upload(dave, id)).toBe(404);
    expect(await upload(carol, id)).toBe(200);
  });

  it("stays on an item when one above it is shared and then revoked", async () => {
    const top = await create(alice);
    const note = await create(alice, top.id);
    await share(note.id, toUser(carol), "edit");
    const { id } = await share(top.id, toUser(carol), "read");
    expect(await upload(carol, note.id)).toBe(200);

    await send(alice, "delete", `/items/${top.id}/grants/${id}`);
    expect(await upload(carol, note.id)).toBe(200);
    expect(await statusOf(carol, "get", `/items/${top.id}`)).toBe(404);
  });
});

describe("managing grants", () => {
  it("returns and lists them", async () => {
    const { id } = await create(alice);
    const user = await share(id, toUser(carol), "read");
    const team = await share(id, toTeam(blue), "comment");

    expect(user).toEqual({
      createdAt: expect.any(String) as string,
      grantee: {
        displayName: "carol",
        email: carol.email,
        type: "user",
        userId: carol.id,
      },
      id: expect.any(String) as string,
      itemId: id,
      level: "read",
      updatedAt: expect.any(String) as string,
    });
    expect(team.grantee).toEqual({ name: "Blue", teamId: blue, type: "team" });
    expect(await listGrants(id)).toEqual([user, team]);
  });

  it("replaces the level when shared again, up or down", async () => {
    const { id } = await create(alice);
    for (const grantee of [toUser(carol), toTeam(blue)]) {
      const first = await share(id, grantee, "read");
      for (const level of ["edit", "comment"]) {
        const again = await share(id, grantee, level, 200);
        expect(again).toMatchObject({ id: first.id, level });
      }
    }
    expect(await listGrants(id)).toHaveLength(2);
  });

  it("changes a level", async () => {
    const { id } = await create(alice);
    const grant = await share(id, toUser(carol), "edit");
    const path = `/items/${id}/grants/${grant.id}`;

    const response = await send(alice, "patch", path, { level: "read" });
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: grant.id, level: "read" });
    expect(await upload(carol, id)).toBe(403);
    expectProblem(await send(alice, "patch", path, { level: "admin" }), 400);
  });

  it("is open to the author and team admins, not to other members", async () => {
    const byAlice = await create(alice);
    const byBob = await create(bob);
    const { id } = await share(byAlice.id, toUser(carol), "read");
    const body = { grantee: toUser(carol), level: "edit" };
    const own = `/items/${byBob.id}/grants`;
    const other = `/items/${byAlice.id}/grants`;

    expect(await statusOf(bob, "post", own, body)).toBe(201);
    expect(await statusOf(alice, "get", own)).toBe(200);
    for (const [method, path, sent] of [
      ["get", other, undefined],
      ["post", other, body],
      ["patch", `${other}/${id}`, { level: "edit" }],
      ["delete", `${other}/${id}`, undefined],
    ] as const) {
      expectProblem(await send(bob, method, path, sent), 403);
      // Root is the account admin, and has no access to any team's items.
      expectProblem(await send(root, method, path, sent), 404);
    }
  });

  it("does not reach a grant through another item", async () => {
    const first = await create(alice);
    const second = await create(bob);
    const { id } = await share(first.id, toUser(carol), "read");
    const path = `/items/${second.id}/grants/${id}`;

    expectProblem(await send(bob, "patch", path, { level: "edit" }), 404);
    expectProblem(await send(bob, "delete", path), 404);
    expect(await listGrants(first.id)).toMatchObject([{ id, level: "read" }]);
  });

  it("refuses an unknown grantee and anyone who has access as the owner", async () => {
    const { id } = await create(alice);
    for (const grantee of [
      { email: "nobody@example.com", type: "user" },
      toTeam(missingId),
      toTeam(red),
      toUser(bob),
      toUser(alice),
      { ...toUser(carol), teamId: blue },
      { type: "user" },
    ]) {
      const body = { grantee, level: "read" };
      expectProblem(
        await send(alice, "post", `/items/${id}/grants`, body),
        400,
      );
    }
    expect(await listGrants(id)).toEqual([]);
  });

  it("needs a token", async () => {
    const { id } = await create(alice);
    for (const path of [`/items/${id}/grants`, "/items/shared-with-me"]) {
      expectProblem(await request(app).get(path), 401);
    }
  });

  it("ends when the item is deleted", async () => {
    const top = await create(alice);
    const { id } = await create(alice, top.id);
    await share(id, toUser(carol), "read");

    expect(await statusOf(bob, "delete", `/items/${top.id}`)).toBe(204);
    expect(db.select().from(grants).all()).toEqual([]);
  });
});

describe("shared with me", () => {
  async function listShared(
    caller: Caller,
    query = "",
  ): Promise<ItemPageResource> {
    const response = await send(caller, "get", `/items/shared-with-me${query}`);
    expect(response.status).toBe(200);
    return response.body as ItemPageResource;
  }

  it("lists items granted to the user or their teams once, newest first", async () => {
    const first = await create(alice);
    const second = await create(alice);
    await create(alice, first.id);
    await create(alice);
    await share(second.id, toUser(dave), "read");
    await share(first.id, toUser(dave), "read");
    await share(first.id, toTeam(blue), "edit");

    expect(await listShared(dave)).toEqual({
      items: [second, first],
      nextCursor: null,
    });
    expect((await listShared(carol)).items).toEqual([first]);
    expect((await listShared(alice)).items).toEqual([]);

    const page = await listShared(dave, "?limit=1");
    expect(page).toEqual({ items: [second], nextCursor: second.id });
    expect(await listShared(dave, `?limit=1&cursor=${second.id}`)).toEqual({
      items: [first],
      nextCursor: null,
    });
  });
});
