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
- Reason: _not yet recorded_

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

## With more time

Nothing yet.
