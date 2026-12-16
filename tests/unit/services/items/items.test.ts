import { eq } from "drizzle-orm";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Item } from "../../../../src/models/item/item.js";
import { type Db, getDb, openDb } from "../../../../src/data/client.js";
import { runMigrations } from "../../../../src/data/migrate.js";
import { items } from "../../../../src/data/tables/items.js";
import { CircularParentError } from "../../../../src/errors/circular-parent-error.js";
import { ItemNotFoundError } from "../../../../src/errors/item-not-found-error.js";
import { UnknownParentError } from "../../../../src/errors/unknown-parent-error.js";
import { createItem } from "../../../../src/services/items/create-item.js";
import { deleteItem } from "../../../../src/services/items/delete-item.js";
import { getItemContent } from "../../../../src/services/items/get-item-content.js";
import { getItem } from "../../../../src/services/items/get-item.js";
import { getTeamItems } from "../../../../src/services/items/get-team-items.js";
import { replaceItemContent } from "../../../../src/services/items/replace-item-content.js";
import { updateItem } from "../../../../src/services/items/update-item.js";
import { createTeam } from "../../../../src/services/teams/create-team.js";
import { createUser } from "../../../../src/services/users/create-user.js";

vi.mock(import("../../../../src/data/client.js"), async (importOriginal) => ({
  ...(await importOriginal()),
  getDb: vi.fn<() => Db>(),
}));

let callerId: string;
let contentPath: string;
let db: Db;
let teamId: string;
let otherTeamId: string;

function add(
  name: string,
  parent?: Item,
  type: Item["type"] = "document",
): Item {
  const parentId = parent?.id ?? null;
  return createItem(callerId, { name, parentId, teamId, type });
}

async function save(item: Item, text: string): Promise<Item> {
  return replaceItemContent(callerId, item.id, "text/plain", Buffer.from(text));
}

async function read(item: Item): Promise<string> {
  return (await getItemContent(callerId, item.id)).bytes.toString();
}

beforeEach(async () => {
  contentPath = await mkdtemp(join(tmpdir(), "notes-"));
  vi.stubEnv("CONTENT_PATH", contentPath);
  db = openDb(":memory:");
  runMigrations(db);
  vi.mocked(getDb).mockReturnValue(db);
  const caller = createUser({
    displayName: "Root",
    email: "root@example.com",
    isAccountAdmin: true,
    mustChangePassword: false,
    passwordHash: "unused",
  });
  callerId = caller.id;
  teamId = createTeam(caller, "Red", caller.email).id;
  otherTeamId = createTeam(caller, "Blue", caller.email).id;
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(contentPath, { recursive: true });
});

describe("moving an item", () => {
  it("is refused into itself or anything beneath it", () => {
    const top = add("top");
    const middle = add("middle", top);
    const bottom = add("bottom", middle);

    for (const parent of [top, middle, bottom]) {
      expect(() =>
        updateItem(callerId, top.id, { parentId: parent.id }),
      ).toThrow(CircularParentError);
    }
    expect(getItem(callerId, top.id).parentId).toBeNull();
  });

  it("is allowed upwards, sideways and to the top", () => {
    const top = add("top");
    const left = add("left", top);
    const right = add("right", top);
    const leaf = add("leaf", left);

    for (const parentId of [top.id, right.id, null]) {
      const moved = updateItem(callerId, leaf.id, { parentId });
      expect(moved).toMatchObject({ name: "leaf", parentId });
    }
  });

  it("is refused to an item of another team, even for a member of both", () => {
    const item = add("item");
    const foreign = createItem(callerId, {
      name: "foreign",
      parentId: null,
      teamId: otherTeamId,
      type: "folder",
    });

    expect(() =>
      updateItem(callerId, item.id, { parentId: foreign.id }),
    ).toThrow(UnknownParentError);
    // The database refuses it too.
    expect(() =>
      db
        .update(items)
        .set({ parentId: foreign.id })
        .where(eq(items.id, item.id))
        .run(),
    ).toThrow(/FOREIGN KEY/);
  });
});

describe("saving content", () => {
  it("replaces the file, leaving none behind", async () => {
    const item = add("note");
    await save(item, "first");
    const saved = await save(item, "second");

    expect(saved.contentSize).toBe(6);
    expect(await read(item)).toBe("second");
    expect(await readdir(contentPath)).toHaveLength(1);
  });

  it("keeps the old content when the database write fails", async () => {
    const item = add("note");
    await save(item, "first");
    db.run(
      "create trigger fail before update on items begin select raise(abort, 'disk full'); end",
    );

    await expect(save(item, "second")).rejects.toThrow(/disk full/);
    expect(await read(item)).toBe("first");
    expect(await readdir(contentPath)).toHaveLength(1);
  });

  it("keeps one complete file when saves overlap", async () => {
    const item = add("note");
    const texts = ["one", "two", "three", "four"];
    await Promise.all(texts.map(async (text) => save(item, text)));

    expect(texts).toContain(await read(item));
    expect(await readdir(contentPath)).toHaveLength(1);
  });

  it("leaves no file when the item is deleted meanwhile", async () => {
    const item = add("note");
    const saving = save(item, "late");
    await deleteItem(callerId, item.id);

    await expect(saving).rejects.toThrow(ItemNotFoundError);
    expect(await readdir(contentPath)).toEqual([]);
  });
});

describe("deleting an item", () => {
  it("removes everything beneath it, files included, and nothing else", async () => {
    const top = add("top", undefined, "folder");
    const note = add("note", top);
    const nested = add("nested", note);
    const other = add("other");
    for (const item of [note, nested, other]) {
      await save(item, item.name);
    }

    await deleteItem(callerId, top.id);

    const left = getTeamItems(callerId, teamId, { limit: 100 }).items;
    expect(left.map(({ id }) => id)).toEqual([other.id]);
    expect(db.select().from(items).all()).toHaveLength(1);
    expect(await readdir(contentPath)).toHaveLength(1);
    expect(await read(other)).toBe("other");
  });

  it("works on a tree deeper than SQLite's cascade limit", async () => {
    const top = add("top");
    let parent = top;
    for (let depth = 0; depth < 1500; depth++) {
      parent = add("child", parent);
    }

    await deleteItem(callerId, top.id);

    expect(db.select().from(items).all()).toEqual([]);
  });
});
