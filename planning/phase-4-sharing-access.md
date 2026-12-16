# Phase 4: Sharing and inherited access

**Budget:** 20 minutes. **Decisions:** D5, D10, D11, D13. **Needs:** phase 3.

## Before starting

Ask Cory for the reasons behind D11 and D13.

## Goal

A team can share a folder or document with another team, or with one user, at read, comment or edit. Access flows down the tree, as in Drive.

## Features

- A grant gives a team or a user a level (read, comment or edit) on one item.
- Create, list, change the level of, and revoke grants on an item.
- One access resolver answers "what level does this user have on this item?":
  1. A member of the owning team has edit.
  2. Otherwise, the highest level among grants to the user, or to any team the user belongs to, on the item or any of its ancestor folders.
  3. Otherwise, no access.
- Every phase-3 item endpoint now uses the resolver instead of the membership check.
- A "shared with me" listing: items granted directly to the caller or to one of their teams.

## Access rules

| Action | Level needed |
|---|---|
| Read metadata, list children, read content | read |
| Comment (phase 6) | comment |
| Replace content, rename | edit |
| Create a grant, change it, revoke it, list grants | The item's author or an admin of the owning team |
| Any action with no access | 404 |

Whether a grantee with edit may also move, delete, or create items inside a shared folder is a spec-stage decision below.

## Proposed endpoints

| Method and path | Purpose |
|---|---|
| `POST /items/{id}/grants` | Share with a team or user at a level |
| `GET /items/{id}/grants` | Grants on this item |
| `PATCH /items/{id}/grants/{grantId}` | Change the level |
| `DELETE /items/{id}/grants/{grantId}` | Revoke |
| `GET /items/shared-with-me` | Items shared with the caller or their teams |

## Test scenarios

Unit (the resolver):

- Owning-team member resolves to edit.
- Level ordering: read < comment < edit.
- The highest of several grants wins (user grant and team grant; item grant and ancestor grant).
- A grant on a grandparent folder reaches a nested document.
- No membership and no grant resolves to none.

Integration (real HTTP):

- A user with a read grant can read content and gets 403 on replacing it.
- A user with a comment grant cannot edit.
- A user with an edit grant can replace content.
- A grant to a team gives access to that team's members, and a member removed from that team loses it.
- A grant on a folder gives access to a document two levels down; revoking it removes that access.
- Moving a document into a shared folder exposes it to the grantee; moving it out removes the access.
- An owning-team member who is neither the author nor an admin gets 403 when sharing.
- A grantee with edit cannot create or revoke grants.
- A user with no access gets 404, not 403.
- Deleting an item removes its grants.

## Spec-stage decisions

- Whether a grantee with edit may move, delete, or create items inside a shared folder, or whether those stay with the owning team.
- Whether "no access" is 404 everywhere and "not enough access" is 403, or something else.
- Whether a second grant to the same team or user on the same item replaces the first or is rejected.
- Whether an item can be shared with its own owning team (it has no effect).

## Done when

The service builds and starts, tests for phases 1 to 4 pass (phase 3 tests still pass against the resolver), the changelog has entries for D11, D13 and each spec-stage decision, and Cory has seen the changes and test output.
