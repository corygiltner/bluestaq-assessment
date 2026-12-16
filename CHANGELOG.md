# Changelog

The record of decisions and iterations for this service. Entries are only added; a later entry refers back to the one it changes.

## Decisions

### 2026-12-15 - Project setup

Time: roughly 10 minutes for the whole step.

**Node 26 and Vitest**

- Decision: Node 26.15.0 (newest stable release, also LTS) and Vitest for unit and integration tests.
- Reason: "Latest version of node for security patches since there have been many recent vulnerabilities and vitest due to the test execution speed."

**TypeScript 6 with ESLint**

- Options: TypeScript 6 with typescript-eslint; TypeScript 7 with Biome; TypeScript 7 with no linter.
- Trade-off: typescript-eslint does not support TypeScript 7 yet, so this stays one major version behind.
- Decision: TypeScript 6 with ESLint, using the rules from my previous projects.
- Reason: "we should be using eslint, here is the eslint that I have used for other projects"

**Compile with tsc**

- Options: compile to `dist/` with `tsc`; run `.ts` files directly with Node's type stripping.
- Trade-off: adds a build step, and type errors fail the build.
- Decision: compile with `tsc`. `npm run build` runs Prettier, ESLint and `tsc`.
- Reason: "we want compilation before running for typechecking, works well for a ci environment"

**Supertest for integration tests**

- Options: Supertest; built-in `fetch` against a server the tests start.
- Trade-off: adds two dev dependencies.
- Decision: Supertest.
- Reason: "real http and what I have used in previous projects"

### 2026-12-15 - How handlers report failures

Time: a few minutes. Not built yet; it arrives with the first endpoint that can fail.

- Options: handlers throw typed errors that one Express error middleware maps to status codes; handlers return a result value that each router checks.
- Trade-off: routers stay flat and error responses stay consistent, but a handler's type does not show what it can throw.
- Decision: typed errors with middleware.
- Reason: "this allows for custom errors to be aggregated into generic http error statuses"

### 2026-12-15 - Data layer with Drizzle

**Drizzle for data access, separate from the handlers**

- Decision: Drizzle over the SQLite database chosen in planning (D9). All data access lives in `src/data/`; handlers call its functions and do not import Drizzle.
- Reason for Drizzle: "main reason that I use drizzle is due to the API where you can use it like an orm with the type safety, but queries are built like sql"
- Reason for the separation: given in the later entry "Entity, model and resource".

**Driver**

- Options: `drizzle-orm` 0.45 with `better-sqlite3`; `drizzle-orm` 1.0 release candidate with Node's built-in `node:sqlite`.
- Trade-off: adds a native dependency. `drizzle-kit` also brings in an old `esbuild` with a moderate advisory about its development server (GHSA-67mh-4wv8-2f99); it is a dev dependency only.
- Decision: `drizzle-orm` 0.45 with `better-sqlite3`.
- Reason: "using the stable release"

**How handlers reach the data**

- Options: repository factories passed into handlers; query functions that use a shared database; repository classes behind interfaces.
- Trade-off: the least code, but tests have to mock a module instead of passing in a fake.
- Decision: query functions that call `getDb()`, which tests mock.
- Reason: "let's not do dependency integration, this should be able to be mocked, there should be a function to get the shared db to be mocked"

**When migrations run**

- Options: at startup; a separate command.
- Trade-off: production needs a deployment step, and the service does not check that it was run.
- Decision: both. Startup applies migrations unless `NODE_ENV` is `production`; `npm run db:migrate` applies them in a deployment.
- Reason: "in a CI environment I would have a step in a deployment to do the migration, at start it should just be for dev"

**The `users` table**

- Account admin: a boolean column, over a role column. Reason: "for simplicity of the implementation, admin should be a scope later"
- Email: kept as entered, with a unique index on `lower(email)`, over storing it in lower case or treating it as case-sensitive. SQLite's `lower` only folds ASCII letters. Reason: "puts relation constraints on the database to utilize the strengths of a rdbms and to prevent account takeover with multiple emails"
- Timestamps: created and updated, over created only or none. Reason: "Standard auditing to check when an entity was last updated"

### 2026-12-15 - Feature decisions from planning

Made before any code and copied here from `planning/decisions.md`, which also lists the options not chosen. The D numbers are the ones used there.

**Auth and users (phase 1)**

- D1: a login endpoint issues a JWT (HS256, secret from the environment, 1-hour expiry, no refresh token), checked by a thin middleware that a hosted provider could replace. Reason: "I would use a hosted service, either google IAM some cloud IAM or a Auth0 to handle authentication so we should have a basic middleware for authentication."
- D2: no open signup. A seeded account admin creates users with a temporary password. Reason: "This is only for the assessment, in a production implementation I would have a bootstrapping process where the root admin would be disabled after initial deployment."
- D3: a user with a temporary password must change it before any other endpoint works. Reason: "Since we are passing around passwords, the user should reset it so that the account remains secure and it is enforced. In practice I would have an email service go through a registration flow so that no secrets are ever passed in plain text or temporary."
- D4: passwords are hashed with argon2id, over scrypt or bcrypt. Reason for hashing: "so that passwords aren't stored in plain text". Reason for argon2id: "Resistance from timing attacks and [c]racking."
- D5: the JWT carries identity only. Team role and item access are read from the database on each request. Reason: "Time constraints, I would have a jwt carry scopes to allow for stateless authorization and enable authorization in the UI."

**All phases**

- D8: all IDs are UUID v7. Reason: "For sortability and indexing, and not big ints because this is a security issue."

**Later phases**

Where no reason is given, it is recorded when that phase starts.

- D6: the account admin creates teams and names each team's first admin. Team admins manage members and roles. The account admin has no access to notes unless a member of the team. Reason: "An account admin should not have global access to the content of the documents, they are purely there to maintain the system."
- D7: an item is a folder or a document that refers to its parent by ID. Moving an item changes only its parent ID. Reason: "I want to make sure that we are using a graph structure for the tree where there is a relation to the parent, moving a folder should just move the parent through IDs."
- D9: SQLite for transactional data, and document content in a local object store on the filesystem. Reason: "If I was to build this later I would use postgres for production and object storage like google cloud storage or s3 for the document store. Main reason is for scalability and cost, large documents in a postgres or sqlite system grow very large and expensive even with toast. This also opens up the opportunity to use a managed key service for encryption at rest."
- D10: access levels are read < comment < edit. Members of the owning team can edit all of its items. Reason: "This is a pattern to allow for a team to create an item and not have to add the team again to access their own content."
- D11: items can be shared with a team or a user at a level. A grant on a folder applies to everything inside it, and the highest grant wins.
- D12: a user can request access to an item at a level. Approval grants that user only, not their team. Confirmed in planning, with no reason given.
- D13: only an item's author or an admin of the owning team can share it, change or revoke grants, or decide requests.
- D14: hard delete. Deleting a folder deletes everything beneath it. See the iteration "Hard delete instead of soft delete". Reason: "Switched from soft because I elected to delay the implementation of soft delete until there was a tash feature."
- D15: comments can only be added and listed, and are built last. Reason: "Comments should be at the very end."

### 2026-12-15 - Phase 1 spec

**Password rules**

- Options: 12 to 128 characters; the same plus a list of common passwords; at least 8 characters with a mix of character types.
- Trade-off: a common password that is long enough is accepted.
- Decision: 12 to 128 characters, with no other rules.
- Reason: "allows for the use of passpharses"

**First account admin**

- Options: credentials from environment variables; a random password printed at first start; a separate seed command.
- Trade-off: one setup step before anyone can log in.
- Decision: environment variables.
- Reason: "inject the bootstrap admin password and allows for simple integration tests"

**Login rate limiting**

- Options: limit attempts in memory; leave it out and list it as a known gap.
- Trade-off: login is open to unlimited password guessing.
- Decision: leave it out.
- Reason: "rate limiting is overkill for the assessment and in a distributed system I would have an api gateway that could control the rate limiting for an endpoint with many services."

**Error response shape**

- Options: Problem Details (RFC 9457); our own `code` and `message` object.
- Trade-off: wordier than a custom shape.
- Decision: Problem Details.
- Reason: "For restful services I trend towards using RFCs to allow for a more consistent and easy integration for consumers."

### 2026-12-15 - Phase 1 build

**Checking requests**

- Options: Zod schemas; `express-openapi-validator`, which checks requests directly against `openapi.yaml`.
- Trade-off: the rules are written in both Zod and the spec, so the two can drift apart.
- Decision: Zod.
- Reason: "for type safety"

**JWT library**

- Options: `jose`; `jsonwebtoken`.
- Trade-off: its API is asynchronous. It can also verify tokens from a hosted provider (D1).
- Decision: `jose`.
- Reason: "Widely adopted and scrutinized open source jwt package"

**Seeding the account admin**

- Decision: the seeded admin does not have to change the password from the environment. Doing so is on the "With more time" list.
- Reason: "Let' not worry about the account admin changing here and add it to the bottom of the features."
- Chosen while building: the service refuses to start while there is neither an account admin nor credentials for one.

### 2026-12-15 - Phase 2 spec

**Last admin of a team**

- Options: refuse to remove or demote the last admin; allow it.
- Trade-off: the last admin has to promote someone else before leaving.
- Decision: refuse, with a 409.
- Reason: "to manage itself"

**Account admin as a team member**

- Options: can be added like any other user; can never be a member.
- Trade-off: the account admin can read a team's notes once that team's admin has added them.
- Decision: "yes like any user"
- Reason: given for D6 in "Feature decisions from planning".

**Adding an email with no account**

- Options: say that no user has the email; give a vague error.
- Trade-off: team admins can find out which emails have accounts.
- Decision: say so, with a 400.
- Reason: "Only users with accounts should be able to be added."

### 2026-12-15 - Phase 3 spec

**Document content**

- Options: any type of file up to 10 MB; Markdown up to 1 MB; plain text up to 1 MB.
- Trade-off: the service cannot check or search inside the content, and it has to serve files it knows nothing about safely.
- Decision: any type of file, up to 10 MB.
- Reason: "this is an api for a note taking application and we need to be able to upload images and what ever document is needed for the UI so it can link", and "we aren't constricting the content, but allowing for a confluence or Notion like hierachy for notes."

**Reading content**

- Options: only from a separate content endpoint; also inside the item.
- Trade-off: opening a document takes two requests.
- Decision: a separate endpoint.
- Reason: "let it stay small"

**Paging listings**

- Options: cursor paging; no paging in this build.
- Trade-off: more to build now, and a client cannot jump to a page by number.
- Decision: cursor paging.
- Reason: "for infinite scrolling and search filtering later"

**Items with the same name**

- Options: allowed; rejected with a 409.
- Trade-off: a user can see two items with the same name side by side.
- Decision: allowed.
- Reason: "confluence allows it too, everything should be ID based for conflict."

**Serving uploaded files**

- Options: show PNG, JPEG, GIF and WebP in the browser and make everything else a download; make everything a download; serve everything as uploaded.
- Trade-off: the service trusts the type the uploader gives, and does not scan files. Browsers are told not to guess the type.
- Decision: show those images, download everything else.
- Reason: "security to prevent code execution in the browser". Recorded as a known gap at my request: "we also need to mark this as a security vulnerability and something to build out in the future"

**Uploading files**

- Options: the raw file as the body of a `PUT`; a multipart form.
- Trade-off: creating a document with content takes two requests, and a plain HTML form cannot upload.
- Decision: the raw file.
- Reason: "Allows for the single upload of files and updates to the text content when the user is editing in the UI."

**Order of listings**

- Options: newest first, by ID; oldest first, by ID; by name.
- Trade-off: a client that wants items by name has to load them all and sort them.
- Decision: newest first, 50 to a page and up to 100. I first chose oldest first, and changed it when giving the reason.
- Reason: "Users are usually most concerned with recent documents and the ID allows for that ordering, we will need to add filtering and ordering later after the document creation is handled."

### 2026-12-15 - Phase 3 build

Chosen while building, with no reason from me yet:

- The caller's access is checked before an uploaded file is read, so only the team's members can send a large one.
- The database also refuses a parent from another team, through a foreign key on the parent and the team together.
- Deleting a tree is one recursive statement instead of a cascading foreign key, because SQLite stops a cascade at 1,000 levels.

### 2026-12-15 - Reasons for three phase 3 build choices

These were recorded without a reason in the phase 3 entry.

- Checking access before an uploaded file is read: "we need to prevent unauthorized uploads"
- The database also refusing a parent from another team: "Refusing a parent from another team requires more access features implemented."
- Deleting a tree in one statement: "Deletes aren't perfect and we need to build out the trash for soft deleting, but we do want the ability to be able to remove any content from the server and will build on it with a time to live ttl for the trashed content."

### 2026-12-15 - Phase 4: sharing and inherited access

**Access cascades (D11)**

- Decision: sharing an item covers everything beneath it, and the highest level that applies wins.
- Reason: "we want it to cascade so that we don't have to grant accedss to every single child item"

**Who can share (D13)**

- Decision: an admin of the owning team, or the item's author while they are a member of that team. An outside editor is the author of what they create, but cannot share it.
- Reason: "the owning team should handle access to prevent leaks or exposure when unintended"

**Scopes built from the database on each request**

- Options: store grants as rows and build the caller's scopes from them on each request; carry the scopes in the JWT; tables for roles, permissions, scopes and grants.
- Trade-off: every request costs a lookup, but revoking a grant or moving an item takes effect immediately.
- Decision: build them on each request. A scope is a path and its levels, and a scope on a path covers every path beneath it. The path comes from the item's place in the tree, because the URL does not show its parents.
- Reason: "so that revoking is immediate"

**What edit means outside the team**

- Options: change content, rename and create items beneath the shared one; everything a member can do; only change content and rename.
- Trade-off: an outside editor has to ask the owning team to move or delete something, even an item they created.
- Decision: change content, rename and create. Moving and deleting stay with the owning team.
- Reason: "They should just be able to contribute to the content that is why we are sharing the document in the first plate."

**404 without access, 403 without enough**

- Options: 404 with no access and 403 when the level is too low; always 404.
- Trade-off: a 403 confirms that the item exists, but only to someone who can already read it.
- Decision: 404 with no access, 403 when the level is too low.
- Reason, in wording I confirmed: the RFC allows it, and it avoids revealing that an item exists.

**Sharing with the owning team**

- Options: refuse it; allow it with no effect.
- Decision: refuse it with a 400. My first answer was to allow it.
- Reason: "the owning team already has access"

**Sharing twice with the same user or team**

- Options: the new level replaces the old one; refuse with a 409.
- Trade-off: one request is enough to change a level, but sharing again at a lower level silently reduces someone's access.
- Decision: replace the level.
- Reason: "for simplicity sake we should replace", with a fuller sharing feature to be built later.

**Sharing an item above one that is already shared**

- Options: keep both grants; the grant higher in the tree removes the ones beneath it for the same user or team.
- Trade-off: nobody loses access by being given more, but each grant has to be revoked separately.
- Decision: keep both, and the highest level wins.
- Reason: none given.

**Sharing with a user who is already in the owning team**

- Options: refuse it with a 400; allow it, so that they keep access if they leave the team.
- Decision: refuse it.
- Reason: "it follows the pattern of the replace"

**Chosen while building**

- Scopes are used only inside the service. The API speaks of levels (read, comment, edit), and each level maps to a set of permissions. Reason: "read comment and edit are the basics that are needed for a document and no need to overcomplicate with more."
- An author can share the item they created, but not the items others created beneath it. Reason: "This was a limitation of the implemenation time and the sharing and access requests need to be built out more."
- Moving an item needs the same permission as deleting it, because it takes the item away from where it was. Reason: "Moving is like a delete so this was simplified for this implementation."
- `PATCH` on a grant stays, although sharing again also changes the level. Reason: "We need a more robust sharing that needs to be designed out later of how we can share but how can a user also see what they have access too."

## Iterations

### 2026-12-15 - Organise source by layer instead of by feature

Time: a few minutes.

- Was: one folder per feature. `src/health/` held both the router and its logic, as created in the "Project setup" step.
- Became: `src/routers/` for HTTP only and `src/handlers/` for business logic as plain functions that do not receive `req` or `res`. A `src/models/` directory will follow when there is a model to put in it.
- Prompted by: my review of the project setup.
- Reason: "each router should be fairly flat and concerned about only the http, we should then have handlers that are functions to contain the business logic"

### 2026-12-15 - Keep each router and its handlers together

Time: a few minutes.

- Was: routers in `src/routers/` and handlers in a separate `src/handlers/`, from "Organise source by layer instead of by feature".
- Became: one directory per resource under `src/routers/`, for example `src/routers/health/`, holding one router file and one file per handler. Handlers are still plain functions that do not receive `req` or `res`.
- Prompted by: my review of the previous layout.
- Reason: "this allows for isolation and to separate the concerns for the http integration testing and unit testing the business logic"

### 2026-12-15 - `src/data/` instead of `src/models/`

- Was: a `src/models/` directory would follow when there was a model, from "Organise source by layer instead of by feature".
- Became: `src/data/`, holding the schema, the connection, the migrations and the queries.
- Prompted by: setting up Drizzle.
- Reason: none given. "Entity, model and resource" below brings `src/models/` back alongside `src/data/`.

### 2026-12-15 - Leave the planning documents out of the format check

- Was: `npm run build` checked the formatting of `planning/` and failed on it.
- Became: `planning/` is listed in `.prettierignore`, as `CLAUDE.md` already was.
- Prompted by: running the build while adding the data layer.
- Reason: none beyond confirming it: "yes leave out of format"

### 2026-12-15 - One file per table, and queries as services

- Was: one `src/data/schema.ts` for all tables and one file of query functions per table in `src/data/`, from "Data layer with Drizzle".
- Became: `src/data/tables/` with one file per table, and `src/services/<resource>/` with one function per file, for example `src/services/users/get-user-by-id.ts`. Services build their queries with Drizzle directly, with no repository layer. They still call `getDb()`, which tests mock.
- Prompted by: my review of the data layer.
- Reason: "the repository pattern is handled by drizzle"

### 2026-12-15 - Entity, model and resource

- Was: services returned the table row, including the password hash. `src/models/` had been dropped in "`src/data/` instead of `src/models/`".
- Became: three shapes with a translation at each boundary. The entity (table row) stays inside services, services return a model from `src/models/`, and handlers translate the model into the resource the REST API exposes. The first resource arrives with the first user endpoint.
- Prompted by: my review of the services.
- Reason: "we encapsulate the data entity through the service that can be shared bewtween services, then from the model to the resource so that we do not expose any buisess logic through the api"

**Password hash**

- Options: a separate credentials model; compare the hash inside a service so it never leaves; include it in `User`.
- Trade-off: one more model, and the hash still leaves the service for the code that checks passwords.
- Decision: a separate `UserCredentials` model, returned only by `get-user-credentials`.
- Reason: "we want to prevent leaking the credentials from getting a user"

### 2026-12-15 - Business logic in services instead of handlers

- Was: handlers held the business logic, from "Organise source by layer instead of by feature" and "Keep each router and its handlers together".
- Became: services hold the business rules and the data access. Handlers call services, coordinate several where needed, and translate models into resources. Routers are still HTTP only.
- Options: rules in services; rules in handlers, with services only reading and writing data.
- Trade-off: rules can be shared between endpoints, but unit tests of them need a database or a mocked `getDb()`.
- Prompted by: separating the model from the resource.
- Reason: "business rules in the service abstract id creation and other contrainst needed and isolates the code from the tests. In handlers we want to coordinate multiple services where needed"

### 2026-12-15 - Hard delete instead of soft delete

- Was: soft delete with a trash, the first answer in planning.
- Became: hard delete that removes a folder's whole subtree (D14).
- Prompted by: deciding how much of a trash feature to build.
- Reason: "we should just do a hard delete and we should add a piece in the readme that we should have a trash feature, the delete of a folder should recursively delete everything."

### 2026-12-15 - Resources in their own directory

- Was: each resource type was declared beside the handler that returned it.
- Became: `src/resources/` with one file per resource. The functions that translate a model into a resource stay with the handlers, as the ones that translate an entity into a model stay with the services.
- Prompted by: my review of the phase 1 build.
- Reason: "Resources should go in their own files in a directory called resources like models"

### 2026-12-15 - Request parsing in the resources

- Was: `src/resources/` held only what the API returns. Request schemas were beside their routers, which parsed the body with them.
- Became: each request body is a resource too, for example `src/resources/login-request.ts`, which holds its Zod schema, its type and the function that parses it. Routers only call that function.
- Prompted by: my review of "Resources in their own directory".
- Reason: "schema parsing should be included in the resources"

### 2026-12-15 - One file per error

- Was: every error class in `src/errors/errors.ts`.
- Became: one file per error in `src/errors/`, for example `src/errors/last-admin-error.ts`.
- Prompted by: my review of the phase 2 build.
- Reason: "errors should have their own file per error that is why there is a directory"

### 2026-12-15 - Models and resources by directory

- Was: one file per subject, for example `src/models/team.ts`, holding several types. Request resources had a file each directly in `src/resources/`.
- Became: one file per type, grouped by subject, for example `src/models/team/team-member.ts` and `src/resources/team/create-team-request.ts`.
- Prompted by: my review of "One file per error".
- Reason: "models and resources should be the same, except organized by directory like team or user"

### 2026-12-15 - Any item can hold other items

- Was: only a folder could be a parent, from D7 in "Feature decisions from planning".
- Became: any item can be a parent, so a document can hold documents and folders. An item still has one parent and belongs to one team, and cannot be moved inside itself or anything beneath it. Deleting a document now deletes everything beneath it, as D14 already does for a folder.
- Options: any item holds items; only folders do.
- Trade-off: deleting a single note can remove a whole subtree.
- Prompted by: wanting a hierarchy like Confluence or Notion, while writing the phase 3 spec.
- Reason: "any item can hold other items you could add a note to a note or a folder to a folder allows for organization but also for the ability to have multiple tabs like a google doc."

### 2026-12-15 - A new file for every save

- Was: replace the content file in place, then update the database. Agreed while preparing the phase 3 spec, and not built.
- Became: write a new file, point the database at it, then delete the old file. A delete removes the database rows first, then the files.
- Options: a new file for every save; replace in place.
- Trade-off: a failure part-way leaves an unused file behind, and nothing cleans those up yet.
- Prompted by: allowing any type of file. After a failure, replacing in place could leave new content recorded under the old type.
- Reason: "write first then record almost like a write ahead log"

### 2026-12-15 - Access requests and comments cut

- Was: phases 5 (access requests) and 6 (comments) were planned after sharing.
- Became: neither is built. Both are under "With more time". The `comment` level stays in the API, and for now allows the same as `read`.
- Prompted by: 20 minutes left in the time box.
- Reason: "We need to stop here, and work on the reponse for the deliverable"

## With more time

- Make account admin a scope instead of a boolean column on `users`.
- Carry scopes in the JWT, for stateless authorization and so that a UI can tell what the user may do. Changes to a user's access would then take effect only when their token is renewed.
- Replace temporary passwords with a registration flow by email, so that no password is ever passed in plain text.
- Limit the rate of login attempts, at an API gateway in front of the services.
- Make the seeded account admin change the password that came from the environment.
- A trash, so that deleted items can be restored.
- A more comprehensive sharing feature: who can share what, a single place to see and remove all of someone's access, and a way for users to see everything they have access to. `GET /items/shared-with-me` lists only the items shared directly.
- A time to live for trashed items, after which they are permanently removed.
- Make uploads safer: check that a file is the type it claims to be, scan it for malware, and serve it from a separate domain.
- Filtering, search and a choice of order in listings.
- Access requests: someone who is sent a link to an item can ask for access to it.
- Comments, and real-time collaboration using a CRDT such as Yjs.
- Encrypt content at rest with a managed key service, tied to the access grants.
- Postgres and cloud object storage in place of SQLite and the local filesystem, so that the service can scale horizontally.
