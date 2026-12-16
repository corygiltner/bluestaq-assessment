import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "../../src/models/user/user.js";
import type { ItemPageResource } from "../../src/resources/item/item-page.js";
import type { ItemResource } from "../../src/resources/item/item.js";
import { createApp } from "../../src/app.js";
import { type Db, getDb, openDb } from "../../src/data/client.js";
import { runMigrations } from "../../src/data/migrate.js";
import { issueAccessToken } from "../../src/services/auth/issue-access-token.js";
import { addTeamMember } from "../../src/services/teams/add-team-member.js";
import { createTeam } from "../../src/services/teams/create-team.js";
import { createUser } from "../../src/services/users/create-user.js";

vi.mock(import("../../src/data/client.js"), async (importOriginal) => ({
  ...(await importOriginal()),
  getDb: vi.fn<() => Db>(),
}));

const app = createApp();
const uuidV7 = /^[\da-f]{8}-[\da-f]{4}-7/;
const missingId = "01900000-0000-7000-8000-000000000000";

interface Caller extends User {
  token: string;
}

type Method = "delete" | "get" | "patch" | "post" | "put";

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

async function upload(
  caller: Caller,
  id: string,
  type: string,
  bytes: Buffer | string,
): Promise<request.Response> {
  return request(app)
    .put(`/items/${id}/content`)
    .auth(caller.token, { type: "bearer" })
    .set("Content-Type", type)
    .serialize((body: unknown) => body as string)
    .send(bytes);
}

// Keeps the body as bytes, whatever its type.
async function download(caller: Caller, id: string): Promise<request.Response> {
  return request(app)
    .get(`/items/${id}/content`)
    .auth(caller.token, { type: "bearer" })
    .buffer(true)
    .parse((res, done) => {
      const chunks: Buffer[] = [];
      res.on("data", (chunk: string) => {
        chunks.push(Buffer.from(chunk, "binary"));
      });
      res.on("end", () => {
        done(null, Buffer.concat(chunks));
      });
      res.setEncoding("binary");
    });
}

function expectProblem(response: request.Response, status: number): void {
  expect(response.status).toBe(status);
  expect(response.type).toBe("application/problem+json");
}

let root: Caller;
let alice: Caller;
let bob: Caller;
let carol: Caller;
let contentPath: string;
let red: string;
let blue: string;

async function create(
  name: string,
  parentId: null | string = null,
  type = "document",
): Promise<ItemResource> {
  const response = await send(alice, "post", red, { name, parentId, type });
  expect(response.status).toBe(201);
  return response.body as ItemResource;
}

async function list(path: string): Promise<ItemPageResource> {
  const response = await send(bob, "get", path);
  expect(response.status).toBe(200);
  return response.body as ItemPageResource;
}

beforeEach(async () => {
  contentPath = await mkdtemp(join(tmpdir(), "notes-"));
  vi.stubEnv("CONTENT_PATH", contentPath);
  const db = openDb(":memory:");
  runMigrations(db);
  vi.mocked(getDb).mockReturnValue(db);
  root = await addCaller("root", { isAccountAdmin: true });
  alice = await addCaller("alice");
  bob = await addCaller("bob");
  carol = await addCaller("carol");
  const redId = createTeam(root, "Red", alice.email).id;
  addTeamMember(alice.id, redId, bob.email, "member");
  red = `/teams/${redId}/items`;
  blue = `/teams/${createTeam(root, "Blue", carol.email).id}/items`;
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(contentPath, { recursive: true });
});

describe("access to items", () => {
  it("needs a token and a permanent password", async () => {
    const { id } = await create("Plan");
    const dave = await addCaller("dave", { mustChangePassword: true });

    for (const path of [red, `/items/${id}`, `/items/${id}/content`]) {
      expectProblem(await request(app).get(path), 401);
      expectProblem(await send(dave, "get", path), 403);
    }
  });

  it("is hidden from anyone outside the team, the account admin included", async () => {
    const { id } = await create("Secret");
    await upload(alice, id, "text/plain", "secret");
    const endpoints: [Method, string, object?][] = [
      ["get", ""],
      ["patch", "", { name: "Mine" }],
      ["delete", ""],
      ["get", "/children"],
      ["get", "/content"],
    ];

    for (const outsider of [carol, root]) {
      for (const [method, path, body] of endpoints) {
        const response = await send(
          outsider,
          method,
          `/items/${id}${path}`,
          body,
        );
        const missing = await send(
          outsider,
          method,
          `/items/${missingId}${path}`,
          body,
        );
        expectProblem(response, 404);
        expect(response.body).toEqual(missing.body);
      }
      expectProblem(await upload(outsider, id, "text/plain", "mine"), 404);
      expectProblem(await send(outsider, "get", red), 404);
      expectProblem(
        await send(outsider, "post", red, { name: "Mine", type: "folder" }),
        404,
      );
    }
    expect((await download(bob, id)).body).toEqual(Buffer.from("secret"));
  });

  it("gives 404 for an ID that is not a UUID", async () => {
    for (const path of ["", "/children", "/content"]) {
      expectProblem(
        await send(alice, "get", `/items/..%2F..%2Fnotes.db${path}`),
        404,
      );
    }
  });
});

describe("creating an item", () => {
  it("returns it without content, and any member can read it", async () => {
    const folder = await create("Plans", null, "folder");
    const note = await create("Q1", folder.id);

    expect(note).toEqual({
      contentSize: null,
      contentType: null,
      createdAt: expect.any(String) as string,
      createdBy: alice.id,
      id: expect.stringMatching(uuidV7) as string,
      name: "Q1",
      parentId: folder.id,
      teamId: folder.teamId,
      type: "document",
      updatedAt: expect.any(String) as string,
    });
    expect((await send(bob, "get", `/items/${note.id}`)).body).toEqual(note);
  });

  it("works beneath any item, with names that repeat", async () => {
    const note = await create("Note");
    const tab = await create("Tab", note.id);
    const folder = await create("Tab", note.id, "folder");

    const { items } = await list(`/items/${note.id}/children`);
    expect(items.map(({ id }) => id).toSorted()).toEqual(
      [tab.id, folder.id].toSorted(),
    );
    expect((await list(red)).items).toEqual([note]);
  });

  it("rejects a parent that is missing or in another team", async () => {
    const foreign = await send(carol, "post", blue, {
      name: "Blue",
      type: "folder",
    });
    const foreignId = (foreign.body as ItemResource).id;

    for (const parentId of [missingId, foreignId, "not-a-uuid"]) {
      const body = { name: "Q1", parentId, type: "document" };
      expectProblem(await send(alice, "post", red, body), 400);
    }
  });

  it("rejects an invalid body", async () => {
    for (const body of [
      { name: "", type: "folder" },
      { name: "x".repeat(256), type: "folder" },
      { name: "Q1", type: "page" },
      { name: "Q1", teamId: "other", type: "folder" },
    ]) {
      expectProblem(await send(alice, "post", red, body), 400);
    }
  });
});

describe("listing items", () => {
  it("pages from the newest to the oldest", async () => {
    const ids: string[] = [];
    for (const name of ["a", "b", "c", "d", "e"]) {
      ids.push((await create(name)).id);
    }
    const newestFirst = ids.toSorted().toReversed();

    const seen: string[] = [];
    let cursor: null | string = null;
    let pages = 0;
    do {
      const after: string = cursor === null ? "" : `&cursor=${cursor}`;
      const page: ItemPageResource = await list(`${red}?limit=2${after}`);
      // An item added while scrolling does not disturb the later pages.
      await create("new");
      seen.push(...page.items.map(({ id }) => id));
      cursor = page.nextCursor;
      pages++;
    } while (cursor !== null);

    expect(seen).toEqual(newestFirst);
    expect(pages).toBe(3);
  });

  it("has no next page when the last one is exactly full", async () => {
    await create("a");
    await create("b");

    expect((await list(`${red}?limit=2`)).nextCursor).toBeNull();
  });

  it("rejects an invalid limit or cursor", async () => {
    for (const query of ["limit=0", "limit=101", "limit=x", "cursor=x"]) {
      expectProblem(await send(alice, "get", `${red}?${query}`), 400);
    }
  });
});

describe("changing an item", () => {
  it("renames it without moving it", async () => {
    const folder = await create("Plans", null, "folder");
    const note = await create("Q1", folder.id);

    const response = await send(bob, "patch", `/items/${note.id}`, {
      name: "Q2",
    });
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: "Q2", parentId: folder.id });
  });

  it("moves it with everything beneath it", async () => {
    const from = await create("From", null, "folder");
    const to = await create("To", null, "folder");
    const note = await create("Note", from.id);
    const tab = await create("Tab", note.id);

    const moved = await send(alice, "patch", `/items/${note.id}`, {
      parentId: to.id,
    });
    expect(moved.status).toBe(200);
    expect((await list(`/items/${from.id}/children`)).items).toEqual([]);
    expect((await list(`/items/${to.id}/children`)).items).toEqual([
      moved.body,
    ]);
    expect((await list(`/items/${note.id}/children`)).items).toEqual([tab]);
  });

  it("refuses a loop, another team's parent and an empty change", async () => {
    const note = await create("Note");
    const tab = await create("Tab", note.id);
    const foreign = await send(carol, "post", blue, {
      name: "Blue",
      type: "folder",
    });
    const change = async (body: object) =>
      send(alice, "patch", `/items/${note.id}`, body);

    expectProblem(await change({ parentId: note.id }), 409);
    expectProblem(await change({ parentId: tab.id }), 409);
    const foreignId = (foreign.body as ItemResource).id;
    expectProblem(await change({ parentId: foreignId }), 400);
    expectProblem(await change({}), 400);
  });
});

describe("content", () => {
  it("comes back exactly as uploaded, whatever its type", async () => {
    const { id } = await create("File");
    const json = '{ "spaced":  1 }';
    const files: [string, Buffer][] = [
      ["text/markdown", Buffer.from("# Héllo")],
      ["application/json", Buffer.from(json)],
      ["application/octet-stream", Buffer.from([0, 255, 128, 13, 10])],
      ["text/plain", Buffer.alloc(0)],
    ];

    for (const [type, bytes] of files) {
      const saved = await upload(bob, id, type, bytes);
      expect(saved.status).toBe(200);
      expect(saved.body).toMatchObject({
        contentSize: bytes.length,
        contentType: type,
      });
      const response = await download(alice, id);
      expect(response.status).toBe(200);
      expect(response.headers["content-type"]).toBe(type);
      expect(response.body).toEqual(bytes);
    }
  });

  it("is shown in the browser only for common images", async () => {
    const { id } = await create("Café (1).png");
    const name = "filename*=UTF-8''Caf%C3%A9%20%281%29.png";

    for (const [type, disposition] of [
      ["image/png", "inline"],
      ["image/svg+xml", "attachment"],
      ["text/html", "attachment"],
    ] as const) {
      await upload(alice, id, type, "content");
      const { headers } = await download(alice, id);
      expect(headers["content-disposition"]).toBe(`${disposition}; ${name}`);
      expect(headers["x-content-type-options"]).toBe("nosniff");
    }
  });

  it("is limited to 10 MB", async () => {
    const { id } = await create("Big");
    const limit = 10 * 1024 * 1024;

    const largest = await upload(alice, id, "video/mp4", Buffer.alloc(limit));
    expect(largest.status).toBe(200);
    expectProblem(
      await upload(alice, id, "video/mp4", Buffer.alloc(limit + 1)),
      413,
    );
  });

  it("is refused for a folder, and is missing until the first upload", async () => {
    const folder = await create("Plans", null, "folder");
    const note = await create("Note");

    expectProblem(await upload(alice, folder.id, "text/plain", "x"), 409);
    expectProblem(await send(alice, "get", `/items/${folder.id}/content`), 409);
    expectProblem(await send(alice, "get", `/items/${note.id}/content`), 404);
  });

  it("needs a valid Content-Type", async () => {
    const { id } = await create("Note");

    expectProblem(await upload(alice, id, "not a type", "x"), 400);
    expectProblem(await send(alice, "put", `/items/${id}/content`), 400);
  });
});

describe("deleting an item", () => {
  it("removes everything beneath it and the stored files", async () => {
    const folder = await create("Plans", null, "folder");
    const note = await create("Note", folder.id);
    const tab = await create("Tab", note.id);
    await upload(alice, note.id, "text/plain", "note");
    await upload(alice, tab.id, "text/plain", "tab");
    expect(await readdir(contentPath)).toHaveLength(2);

    const response = await send(bob, "delete", `/items/${folder.id}`);
    expect(response.status).toBe(204);

    for (const { id } of [folder, note, tab]) {
      expectProblem(await send(alice, "get", `/items/${id}`), 404);
    }
    expect(await readdir(contentPath)).toEqual([]);
  });
});
