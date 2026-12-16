# Phase 1: Auth and users

**Budget:** 25 minutes. **Decisions:** D1, D2, D3, D4, D5, D8.

## Before starting

- Confirm the scaffold builds, starts and passes its existing tests.
- Add the decisions in [decisions.md](decisions.md) to the existing `CHANGELOG.md` as new entries.
- The changelog entry "How handlers report failures" (typed errors mapped by one error middleware) has no reason recorded; ask Cory for it, since this phase builds it.
- Ask Cory for the reasons behind D3, D4 and D5.

## Goal

A caller can sign in and every later endpoint can know who is calling. Users exist only because the account admin created them.

## Features

- One account admin is seeded when the service first starts.
- Login with email and password returns a JWT (HS256, 1-hour expiry) carrying the user's ID only.
- The account admin creates a user with an email, a display name and a temporary password.
- A user changes their own password by giving the current one and a new one.
- A user created with a temporary password is blocked from everything except changing their password.
- "Who am I" returns the caller's own profile.
- Authentication middleware that verifies the token and loads the user, kept thin so a hosted provider could replace it.
- One error response shape used by every endpoint from here on.

## Access rules

| Action | Who |
|---|---|
| Log in | Anyone with valid credentials |
| Create a user | Account admin |
| Change own password | Any signed-in user, including one with a temporary password |
| Who am I | Any signed-in user who has changed their temporary password |

## Proposed endpoints

| Method and path | Purpose |
|---|---|
| `POST /auth/login` | Exchange email and password for a JWT |
| `POST /auth/change-password` | Replace the caller's password; clears the forced-change flag |
| `POST /users` | Account admin creates a user with a temporary password |
| `GET /users/me` | The caller's profile |

## Test scenarios

Unit:

- A password hash verifies the right password and rejects a wrong one.
- A token signed with another secret, an expired token and a malformed token are all rejected.

Integration (real HTTP):

- A wrong password and an unknown email return the same 401 response.
- A request with no token, or a bad token, gets 401.
- A new user can log in with the temporary password, gets 403 on `GET /users/me`, changes the password, then gets 200.
- The old temporary password stops working after the change.
- A non-admin gets 403 on `POST /users`.
- Creating a user with an email already in use is rejected.
- No response ever contains a password or its hash.
- User IDs are UUID v7.

## Spec-stage decisions

Asked with options when this phase reaches its spec stage:

- Password rules (minimum length, anything else).
- How the bootstrap admin's credentials are supplied (environment, seed script, printed once).
- Whether login rate limiting is in this build or on the tracker.
- The error response body shape (the mechanism, typed errors with middleware, is already in the changelog).

## Done when

The service builds and starts, the scenarios above pass, the changelog has entries for D1 to D5 and for each spec-stage decision, and Cory has seen the changes and test output.
