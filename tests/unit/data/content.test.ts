import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { deleteContent } from "../../../src/data/content/delete-content.js";
import { readContent } from "../../../src/data/content/read-content.js";
import { writeContent } from "../../../src/data/content/write-content.js";

let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), "notes-"));
  vi.stubEnv("CONTENT_PATH", join(directory, "content"));
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(directory, { recursive: true });
});

it("writes, reads and deletes content by a key of its own", async () => {
  const bytes = Buffer.from([0, 255, 10, 13]);
  const key = await writeContent(bytes);
  const other = await writeContent(Buffer.from("other"));

  expect(await readdir(join(directory, "content"))).toEqual(
    [key, other].toSorted(),
  );
  expect(await readContent(key)).toEqual(bytes);

  await deleteContent(key);
  expect(await readContent(key)).toBeUndefined();
  expect(await readContent(other)).toEqual(Buffer.from("other"));
});

it("ignores content that is already deleted", async () => {
  await expect(deleteContent("missing")).resolves.toBeUndefined();
});
