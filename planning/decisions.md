# Decisions made in planning

Made on 2026-12-15, before any code. Phase 1 adds these to the existing `CHANGELOG.md` as new entries.

Reasons are Cory's words, quoted as given. "Reason at phase start" means Cory chose to give the reason when the phase that builds it begins, before its changelog entry is written. No reason here was written on Cory's behalf.

| # | Decision | Phase | Reason |
|---|---|---|---|
| D1 | Built-in auth: a login endpoint issues a JWT (HS256, secret from the environment, 1-hour expiry, no refresh token). A thin authentication middleware, so a hosted provider can replace it. | 1 | "I would use a hosted service, either google IAM some cloud IAM or a Auth0 to handle authentication so we should have a basic middleware for authentication." Flagged as basic and a vulnerability in the feature tracker. |
| D2 | No open signup. A seeded account admin creates users with a temporary password. | 1 | "This is only for the assessment, in a production implementation I would have a bootstrapping process where the root admin would be disabled after initial deployment." Flagged in the feature tracker. |
| D3 | A user with a temporary password must change it before any other endpoint works (403 until then). | 1 | Reason at phase start |
| D4 | Passwords are hashed with argon2id. | 1 | Reason at phase start |
| D5 | The JWT carries identity only. Team role and item access level are read from the database on each request. | 1, 2, 4 | Reason at phase start |
| D6 | The account admin creates teams and names each team's first admin. Team admins add and remove members and set role (admin or member). The account admin has no access to notes unless a member of the team. | 2 | Reason at phase start |
| D7 | Drive-style tree: an item is a folder or a document, with a relation to its parent by ID. Moving an item changes its parent ID only. | 3 | "I want to make sure that we are using a graph structure for the tree where there is a relation to the parent, moving a folder should just move the parent through IDs." |
| D8 | All IDs are UUID v7. | all | "For sortability and indexing, and not big ints because this is a security issue." |
| D9 | SQLite for transactional data; document content in a local object store (the filesystem). | 3 | "If I was to build this later I would use postgres for production and object storage like google cloud storage or s3 for the document store. Main reason is for scalability and cost, large documents in a postgres or sqlite system grow very large and expensive even with toast. This also opens up the opportunity to use a managed key service for encryption at rest." |
| D10 | Access levels are read < comment < edit. Members of the owning team have edit on all of the team's items. | 3, 4 | Reason at phase start |
| D11 | Items can be shared with another team, or with a user, at a level. A grant on a folder applies to everything inside it. The effective level is the highest grant on the item or any ancestor. | 4 | Reason at phase start |
| D12 | A user can request access to an item at a level. Approval creates a grant for that user only, not for their team. | 5 | Confirmed by Cory in planning |
| D13 | Sharing, changing or revoking grants, and approving or denying requests, is limited to the item's author or an admin of the owning team. | 4, 5 | Reason at phase start |
| D14 | Hard delete. Deleting a folder deletes everything beneath it, including content files, grants, requests and comments. Trash is a README "with more time" item. | 3 | Reason at phase start. See the iteration below. |
| D15 | Comments (add and list only) are built last. | 6 | "Comments should be at the very end." |

## Iterations during planning

**Delete behaviour (D14).** The first answer was soft delete (a trash). When asked how much of the trash feature to build, Cory changed it: "we should just do a hard delete and we should add a piece in the readme that we should have a trash feature, the delete of a folder should recursively delete everything." This is recorded in the changelog as an iteration, with Cory's reason asked at the start of phase 3.

## Options that were offered and not chosen

Kept so the changelog can say what the alternatives were.

- **Auth:** static API key per user; open self-service registration.
- **JWT contents:** coarse API scopes in the token plus database levels; roles and grants baked into the token.
- **Tree:** per-item grants with no inheritance; folders that only organise and cannot be shared; a hierarchy of teams instead of notes.
- **Storage:** in-memory repository; Postgres via Docker; content stored in SQLite.
- **Password hashing:** scrypt from `node:crypto`; bcrypt.
- **Temporary password:** change optional; temporary password that also expires after 24 hours.
- **Teams:** any user creates a team; account admin manages all membership; account admin as a superuser over all notes; invite codes.
- **Owning-team members:** only author or admin may delete; a per-member level set by the admin.
- **Sharing and approval:** owning team's admins only; anyone with edit access.
- **Delete:** hard delete refusing a non-empty folder; soft delete with restore.
- **Comments:** access level only, with no endpoints; dropping the comment level.
