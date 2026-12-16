# Phase 6: Comments

**Budget:** 10 minutes. **Decisions:** D10, D15. **Needs:** phase 4. **Cut first** if time runs short.

## Goal

The comment access level does something: a user with comment access can leave a comment without being able to change the document.

## Features

- Add a comment to an item. A comment records its author, body and time.
- List an item's comments, oldest first.
- Comments are removed when their item is deleted.

Not in this phase: editing or deleting a comment, replies and threads.

## Access rules

| Action | Level needed |
|---|---|
| List comments | read |
| Add a comment | comment or edit |

Levels come from the phase 4 resolver, so a grant on a folder allows commenting on what is inside it.

## Proposed endpoints

| Method and path | Purpose |
|---|---|
| `POST /items/{id}/comments` | Add a comment |
| `GET /items/{id}/comments` | List comments |

## Test scenarios

Integration (real HTTP):

- A user with a read grant can list comments and gets 403 on adding one.
- A user with a comment grant can add a comment and still gets 403 on replacing content.
- An owning-team member can add and list comments.
- A user with no access gets 404 on both endpoints.
- An empty comment body is rejected.
- Deleting an item removes its comments.

## Spec-stage decisions

- Whether comments are allowed on folders or on documents only.
- Maximum comment length.
- Whether the comment list is paginated in this build.

## Done when

The service builds and starts, all tests pass, the changelog has an entry for D15 and each spec-stage decision, and Cory has seen the changes and test output. If this phase is cut, it is added to [feature-tracker.md](feature-tracker.md) and the changelog.
