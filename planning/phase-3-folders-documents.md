# Phase 3: Folders and documents

**Budget:** 30 minutes. **Decisions:** D7, D8, D9, D10, D14. **Needs:** phase 2.

## Before starting

Ask Cory for the reasons behind D10 and D14 (including why soft delete became hard delete).

## Goal

A team has a Drive-style tree of folders and documents that its members can build, read, reorganise and delete. This is the core of the service; if the build stopped here it would still be a usable team notes backend.

## Features

- An item is a folder or a document. Every item belongs to one team and records who created it.
- An item has an optional parent, which must be a folder in the same team. No parent means it sits at the team's root.
- Create a folder or a document at the root or inside a folder.
- Read an item's metadata.
- List a team's root items; list a folder's children.
- Read and replace a document's content. Metadata lives in SQLite; content lives in the filesystem object store.
- Rename an item.
- Move an item by changing its parent ID. Nothing else about the item or its descendants changes.
- Delete an item permanently. Deleting a folder deletes everything beneath it, including the content files.

## Access rules

In this phase access comes from team membership only. Phase 4 widens it with grants.

| Action | Who |
|---|---|
| Create, read, list, edit content, rename, move, delete | Any member of the owning team |
| Anything | Everyone else gets 404, so item existence is not revealed |

## Proposed endpoints

| Method and path | Purpose |
|---|---|
| `POST /teams/{teamId}/items` | Create a folder or document (optional parent) |
| `GET /teams/{teamId}/items` | The team's root items |
| `GET /items/{id}` | Item metadata |
| `GET /items/{id}/children` | A folder's children |
| `GET /items/{id}/content` | A document's content |
| `PUT /items/{id}/content` | Replace a document's content |
| `PATCH /items/{id}` | Rename, or move by giving a new parent ID |
| `DELETE /items/{id}` | Permanent, recursive delete |

## Test scenarios

Unit:

- The cycle check rejects moving a folder into itself or into one of its descendants.
- The object store writes, reads and deletes by item ID, and builds its file path from the ID alone.

Integration (real HTTP):

- A member creates a folder, a document inside it, writes content and reads the same content back.
- A member of another team gets 404 on every item endpoint.
- A parent that is a document, a parent in another team, or a parent that does not exist is rejected.
- Content endpoints on a folder are rejected.
- Moving a folder into its own descendant is rejected; a valid move changes where the item is listed and leaves its children attached.
- Moving an item to another team is rejected.
- Deleting a folder removes every descendant, and their content files are gone from the store.
- Item IDs are UUID v7.
- An ID that is not a UUID is rejected before it reaches the store.

## Spec-stage decisions

- Content format (plain text, markdown) and maximum size.
- Whether content is returned inside the item or only from the separate content endpoint.
- Whether listings are paginated in this build.
- Whether sibling names must be unique within a folder.
- What happens if the database write succeeds and the content file write fails, or the other way round.

## Done when

The service builds and starts, tests for phases 1 to 3 pass, the changelog has entries for D7, D9, D10, D14 (as an iteration) and each spec-stage decision, and Cory has seen the changes and test output.
