# bluestaq-assessment

The backend for a note-taking service shared among several small teams: a REST API in TypeScript on Express, with SQLite for records and the filesystem for content.

This is a proof of concept. [Run it](#run-it) has the setup, [openapi.yaml](openapi.yaml) is the API contract, and [CHANGELOG.md](CHANGELOG.md) records every decision and iteration, with the options and trade-offs.

## Architecture

```text
router (HTTP) -> handler (model to resource) -> service (rules, access) -> SQLite (Drizzle)
                                                                        -> content files
```

- **The spec comes first.** Each feature went from OpenAPI spec to model, endpoint, unit tests, then integration tests over real HTTP.
- **Three shapes of data.** A table row stays inside the services, services return a model, and handlers translate it into the API's resource. A password hash, for example, is not part of the user model or any response.

## Design choices

These three took the most time. I started with teams: how to bootstrap an admin, add users and form teams. Authentication and authorization came before any notes.

### 1. Security and team administration first

- **Bootstrap:** the first start creates an account admin from environment variables. They create users and teams, and each team's admins manage its members.
- **Separation of duties:** the account admin maintains the system and cannot see a team's content unless they are a member of it.
- **Authentication:** passwords are hashed with argon2id, and access tokens are JWTs that last one hour. A temporary password must be replaced before anything else works.
- **Trade-off:** built-in authentication runs with no outside dependencies, but a production system should use an identity provider.

### 2. A generic tree of items

I had a mix of Confluence, Notion and Google Drive in mind, where notes are more than text.

- **Any item can hold other items.** An item is a folder or a document, and a document can have children too. The front end can present that as folders, nested pages or tabs.
- **Content can be any type of file**, such as Markdown or images, up to 10 MB. The API stores the bytes and media type without interpreting them.
- **Records and content are stored separately.** Each save writes a new file and then updates the database, so a failed save never damages the existing content.
- **Trade-off:** the server cannot validate or search content it does not understand. To stop uploads from running code in a browser, everything except common image types is served as a download.

### 3. Sharing that cascades

An item can be shared with a user or another team at `read`, `comment` or `edit`, and everything beneath it is shared too. Nobody has to grant access to each child.

- **Path scopes:** an item's place in the tree gives it a path, such as `teams/T/items/A/B`. A scope on a path covers everything beneath it, and the highest level wins.
- **Checked on every request:** scopes are built from the database, not carried in the token, so revoking a grant or moving an item takes effect immediately. The trade-off is extra queries on each request.
- **The owning team stays in control:** outside editors can contribute content, but cannot move, delete or share.
- **No leaks through errors:** without access, an item returns the same 404 as one that does not exist. A 403 means the caller can read it but needs a higher level.

## With more time

**Security**

- Replace admin-set temporary passwords with an email registration flow or an identity provider, so that no password is passed around in plain text.
- Scan uploads for malware, verify their type, and serve them from an isolated domain.
- Encrypt content at rest with a managed key service, and tie key access to the same permissions as the content.
- Add refresh tokens, token revocation, and login rate limiting at an API gateway.

**Scale**

- The service is a monolith that depends on a local SQLite file and disk, so it cannot scale horizontally. I would move records to Postgres and content to cloud object storage, which leaves the API stateless.

**Features**

- **Access requests:** someone who is sent a link can ask for access, and the owning team approves or denies it. Planned, but cut for time.
- **Comments:** also planned and cut. The `comment` level exists, but for now it allows the same as `read`.
- **Real-time collaboration** using a CRDT such as Yjs. Today the last save wins.
- **Fuller sharing:** one place to see and remove all of someone's access, and for users to see everything they can open.
- **Trash:** deletes are permanent. I would add restore, with a time to live before permanent removal.
- **Search, filtering and sorting.**

## Run it

Requires Node 26 (`nvm install` picks up the version in `.nvmrc`).

```sh
npm install
cp .env.example .env
```

Fill in `JWT_SECRET`, `ACCOUNT_ADMIN_EMAIL` and `ACCOUNT_ADMIN_PASSWORD` in `.env`; the file explains each one. Then:

```sh
npm run build
npm start
```

The service listens on port 3000, or on `PORT` if it is set. Data is stored in a SQLite file at `data/notes.db`, or at `DATABASE_PATH` if it is set. Uploaded content is stored as files in `data/content/`, or in `CONTENT_PATH` if it is set.

Startup applies database migrations unless `NODE_ENV` is `production`; there, run `npm run db:migrate` as a deployment step after the build.

The first start creates the account admin. Log in as them to get a token, then create users with it:

```sh
curl localhost:3000/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"<admin email>","password":"<admin password>"}'

curl localhost:3000/users -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{"email":"sam@example.com","displayName":"Sam","temporaryPassword":"<temporary password>"}'
```

A new user must replace the temporary password through `POST /auth/change-password` before doing anything else.

The account admin creates teams, and a team's members then build its tree of folders and documents. A document's content is uploaded as a raw file of any type, up to 10 MB:

```sh
curl localhost:3000/teams/<team id>/items -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{"type":"document","name":"Plan"}'

curl -X PUT localhost:3000/items/<item id>/content -H 'Content-Type: text/markdown' \
  -H 'Authorization: Bearer <token>' --data-binary @plan.md
```

An item can be shared with another user, or with another team by its ID, at `read`, `comment` or `edit`. Everything beneath it is shared too:

```sh
curl localhost:3000/items/<item id>/grants -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{"grantee":{"type":"user","email":"sam@example.com"},"level":"read"}'
```

## Scripts

| Script                     | What it does                                    |
| -------------------------- | ----------------------------------------------- |
| `npm run dev`              | Run from source and restart on changes          |
| `npm run build`            | Check formatting, lint, then compile to `dist/` |
| `npm run format`           | Rewrite files with Prettier                     |
| `npm run lint:fix`         | Fix lint errors that can be fixed automatically |
| `npm test`                 | Run all tests                                   |
| `npm run test:unit`        | Run the unit tests                              |
| `npm run test:integration` | Run the integration tests, through real HTTP    |
| `npm run db:generate`      | Generate a migration from `src/data/tables/`    |
| `npm run db:migrate`       | Apply migrations (needs `npm run build` first)  |
