import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AccessLevel } from "../../../../src/models/access/access-level.js";
import type { Permission } from "../../../../src/models/access/permission.js";
import type { Scope } from "../../../../src/models/access/scope.js";
import type { Item } from "../../../../src/models/item/item.js";
import type { User } from "../../../../src/models/user/user.js";
import { type Db, getDb, openDb } from "../../../../src/data/client.js";
import { runMigrations } from "../../../../src/data/migrate.js";
import { grants } from "../../../../src/data/tables/grants.js";
import { getItemAccess } from "../../../../src/services/access/get-item-access.js";
import { hasPermission } from "../../../../src/services/access/has-permission.js";
import { createItem } from "../../../../src/services/items/create-item.js";
import { addTeamMember } from "../../../../src/services/teams/add-team-member.js";
import { createTeam } from "../../../../src/services/teams/create-team.js";
import { removeTeamMember } from "../../../../src/services/teams/remove-team-member.js";
import { createUser } from "../../../../src/services/users/create-user.js";

vi.mock(import("../../../../src/data/client.js"), async (importOriginal) => ({
  ...(await importOriginal()),
  getDb: vi.fn<() => Db>(),
}));

const all: Permission[] = [
  "read",
  "comment",
  "create",
  "update",
  "delete",
  "admin",
];

describe("a scope", () => {
  function allows(path: string, scope: Scope): boolean {
    return hasPermission([scope], path, "read");
  }

  it("covers its own path and every path beneath it, and no other", () => {
    const scope: Scope = { path: "teams/1/items/a", permissions: ["read"] };

    expect(allows("teams/1/items/a", scope)).toBe(true);
    expect(allows("teams/1/items/a/b/c", scope)).toBe(true);
    expect(allows("teams/1/items", scope)).toBe(false);
    expect(allows("teams/1/items/ab", scope)).toBe(false);
    expect(allows("teams/2/items/a", scope)).toBe(false);
  });

  it("allows only its permissions, or all of them for admin", () => {
    const path = "teams/1/items/a";
    const reader: Scope[] = [{ path, permissions: ["read"] }];
    const admin: Scope[] = [{ path, permissions: ["admin"] }];

    expect(all.filter((p) => hasPermission(reader, path, p))).toEqual(["read"]);
    expect(all.filter((p) => hasPermission(admin, path, p))).toEqual(all);
    expect(hasPermission([], path, "read")).toBe(false);
  });
});

describe("a user's access to an item", () => {
  let db: Db;
  let admin: User;
  let member: User;
  let outsider: User;
  let teamId: string;
  let otherTeamId: string;
  let top: Item;
  let middle: Item;
  let leaf: Item;

  function addUser(name: string): User {
    return createUser({
      displayName: name,
      email: `${name}@example.com`,
      isAccountAdmin: name === "admin",
      mustChangePassword: false,
      passwordHash: "unused",
    });
  }

  function add(creator: User, parentId: null | string): Item {
    return createItem(creator.id, {
      name: "item",
      parentId,
      teamId,
      type: "folder",
    });
  }

  function permissions(user: User, item: Item): Permission[] {
    const { path, scopes } = getItemAccess(user.id, item);
    return all.filter((permission) => hasPermission(scopes, path, permission));
  }

  function grant(
    item: Item,
    level: AccessLevel,
    to: { teamId: string } | { userId: string },
  ): void {
    db.insert(grants)
      .values({ ...to, itemId: item.id, level })
      .run();
  }

  beforeEach(() => {
    db = openDb(":memory:");
    runMigrations(db);
    vi.mocked(getDb).mockReturnValue(db);
    admin = addUser("admin");
    member = addUser("member");
    outsider = addUser("outsider");
    teamId = createTeam(admin, "Red", admin.email).id;
    otherTeamId = createTeam(admin, "Blue", admin.email).id;
    addTeamMember(admin.id, teamId, member.email, "member");
    addTeamMember(admin.id, otherTeamId, outsider.email, "member");
    top = add(admin, null);
    middle = add(admin, top.id);
    leaf = add(admin, middle.id);
  });

  it("is everything for a team admin, and all but sharing for a member", () => {
    expect(permissions(admin, leaf)).toEqual(all);
    expect(permissions(member, leaf)).toEqual(
      all.filter((permission) => permission !== "admin"),
    );
  });

  it("includes sharing for the author, on that item alone, until they leave the team", () => {
    const own = add(member, null);
    const beneath = add(admin, own.id);

    expect(permissions(member, own)).toContain("admin");
    expect(permissions(member, beneath)).not.toContain("admin");

    removeTeamMember(admin.id, teamId, member.id);
    expect(permissions(member, own)).toEqual([]);
  });

  it("is nothing without a membership or a grant", () => {
    expect(permissions(outsider, leaf)).toEqual([]);
  });

  it.each<[AccessLevel, Permission[]]>([
    ["read", ["read"]],
    ["comment", ["read", "comment"]],
    ["edit", ["read", "comment", "create", "update"]],
  ])("with a %s grant is %j", (level, expected) => {
    grant(middle, level, { userId: outsider.id });
    expect(permissions(outsider, middle)).toEqual(expected);
  });

  it("comes from a grant on any item above, and not from one beneath", () => {
    grant(middle, "read", { userId: outsider.id });

    expect(permissions(outsider, leaf)).toEqual(["read"]);
    expect(permissions(outsider, top)).toEqual([]);
  });

  it("is the highest of the grants to the user and their teams", () => {
    grant(top, "read", { userId: outsider.id });
    grant(middle, "edit", { teamId: otherTeamId });
    grant(leaf, "comment", { userId: outsider.id });

    expect(permissions(outsider, top)).toEqual(["read"]);
    expect(permissions(outsider, leaf)).toContain("update");
  });

  it("does not include sharing for an author outside the team", () => {
    grant(top, "edit", { userId: outsider.id });
    const own = add(outsider, top.id);

    expect(own.createdBy).toBe(outsider.id);
    expect(permissions(outsider, own)).toEqual([
      "read",
      "comment",
      "create",
      "update",
    ]);
  });
});
