# bluestaq-assessment

The backend for a note-taking service shared among several small teams.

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

The API contract is in [openapi.yaml](openapi.yaml).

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

Decisions and iterations are recorded in [CHANGELOG.md](CHANGELOG.md).
