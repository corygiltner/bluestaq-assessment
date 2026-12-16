# Phase 2: Teams and membership

**Budget:** 15 minutes. **Decisions:** D5, D6, D8. **Needs:** phase 1.

## Before starting

Ask Cory for the reason behind D6.

## Goal

Users belong to teams, and the service can answer "is this caller a member of this team, and are they an admin of it?" from the database on each request.

## Features

- The account admin creates a team and names an existing user as its first admin.
- A team admin adds an existing user to the team by email, as admin or member.
- A team admin changes a member's role and removes a member.
- A user lists the teams they belong to.
- A member views a team and its roster.
- Role checks reusable by later phases: account admin, team admin, team member.

## Access rules

| Action | Who |
|---|---|
| Create a team | Account admin |
| Add, remove or change the role of a member | Admin of that team |
| View a team and its roster | Member of that team |
| List my teams | Any signed-in user |

The account admin gets no access to a team's roster or notes unless they are a member of it. A caller who is not a member gets 404 for the team, so team existence is not revealed.

## Proposed endpoints

| Method and path | Purpose |
|---|---|
| `POST /teams` | Account admin creates a team with its first admin |
| `GET /teams` | Teams the caller belongs to |
| `GET /teams/{teamId}` | Team details and roster |
| `POST /teams/{teamId}/members` | Add a user by email with a role |
| `PATCH /teams/{teamId}/members/{userId}` | Change a member's role |
| `DELETE /teams/{teamId}/members/{userId}` | Remove a member |

## Test scenarios

Unit:

- The role check returns the right answer for an admin, a member, a non-member and the account admin.

Integration (real HTTP):

- A non-account-admin gets 403 on `POST /teams`.
- The named first admin can add a member; a plain member cannot (403).
- A non-member gets 404 on `GET /teams/{teamId}`.
- `GET /teams` lists only the caller's teams.
- Adding an email that does not belong to a user is rejected; adding an existing member twice is rejected.
- A removed member loses access on their next request, with the same token.
- The account admin, when not a member, gets 404 on the team.

## Spec-stage decisions

- Whether a team may lose its last admin (remove or demote), and what happens if it is attempted.
- Whether the account admin may also be added to a team as a member.
- Whether adding an unknown email reveals that the user does not exist.

## Done when

The service builds and starts, phase 1 and phase 2 tests pass, the changelog has entries for D6 and each spec-stage decision, and Cory has seen the changes and test output.
