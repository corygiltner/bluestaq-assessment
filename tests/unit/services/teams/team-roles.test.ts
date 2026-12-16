import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "../../../../src/models/user/user.js";
import { type Db, getDb, openDb } from "../../../../src/data/client.js";
import { runMigrations } from "../../../../src/data/migrate.js";
import { ForbiddenError } from "../../../../src/errors/forbidden-error.js";
import { LastAdminError } from "../../../../src/errors/last-admin-error.js";
import { TeamNotFoundError } from "../../../../src/errors/team-not-found-error.js";
import { addTeamMember } from "../../../../src/services/teams/add-team-member.js";
import { changeTeamMemberRole } from "../../../../src/services/teams/change-team-member-role.js";
import { createTeam } from "../../../../src/services/teams/create-team.js";
import { getTeamRole } from "../../../../src/services/teams/get-team-role.js";
import { requireTeamAdmin } from "../../../../src/services/teams/require-team-admin.js";
import { requireTeamMember } from "../../../../src/services/teams/require-team-member.js";
import { createUser } from "../../../../src/services/users/create-user.js";

vi.mock(import("../../../../src/data/client.js"), async (importOriginal) => ({
  ...(await importOriginal()),
  getDb: vi.fn<() => Db>(),
}));

function addUser(name: string, isAccountAdmin = false): User {
  return createUser({
    displayName: name,
    email: `${name}@example.com`,
    isAccountAdmin,
    mustChangePassword: false,
    passwordHash: "unused",
  });
}

describe("team roles", () => {
  let accountAdmin: User;
  let admin: User;
  let member: User;
  let outsider: User;
  let teamId: string;

  beforeEach(() => {
    const db = openDb(":memory:");
    runMigrations(db);
    vi.mocked(getDb).mockReturnValue(db);

    accountAdmin = addUser("root", true);
    admin = addUser("admin");
    member = addUser("member");
    outsider = addUser("outsider");
    teamId = createTeam(accountAdmin, "Red", admin.email).id;
    addTeamMember(admin.id, teamId, member.email, "member");
  });

  it("are known for members only, and not for the account admin", () => {
    expect(getTeamRole(teamId, admin.id)).toBe("admin");
    expect(getTeamRole(teamId, member.id)).toBe("member");
    expect(getTeamRole(teamId, outsider.id)).toBeUndefined();
    expect(getTeamRole(teamId, accountAdmin.id)).toBeUndefined();
  });

  it("decide who passes the member and admin checks", () => {
    expect(requireTeamMember(teamId, member.id)).toBe("member");
    expect(() => {
      requireTeamAdmin(teamId, admin.id);
    }).not.toThrow();
    expect(() => {
      requireTeamAdmin(teamId, member.id);
    }).toThrow(ForbiddenError);
    expect(() => {
      requireTeamAdmin(teamId, accountAdmin.id);
    }).toThrow(TeamNotFoundError);
  });

  it("leave the last admin in place when a demotion is refused", () => {
    expect(() =>
      changeTeamMemberRole(admin.id, teamId, admin.id, "member"),
    ).toThrow(LastAdminError);
    expect(getTeamRole(teamId, admin.id)).toBe("admin");
  });
});
