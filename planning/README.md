# Feature plan: team note-taking service

Readiness: READY (2026-12-15)

What gets built in the 2-hour build, in what order, and with what time budget. This is a feature plan, not an implementation plan: file layout, libraries and code structure belong to the project scaffold and to each phase's own work.

## Files

| File | Holds |
|---|---|
| [decisions.md](decisions.md) | Every decision made in planning, with Cory's reason verbatim where given |
| [feature-tracker.md](feature-tracker.md) | Known security gaps and "with more time" items |
| [phase-1-auth-users.md](phase-1-auth-users.md) | Auth and users |
| [phase-2-teams-membership.md](phase-2-teams-membership.md) | Teams and membership |
| [phase-3-folders-documents.md](phase-3-folders-documents.md) | Folders and documents (the tree) |
| [phase-4-sharing-access.md](phase-4-sharing-access.md) | Sharing and inherited access |
| [phase-5-access-requests.md](phase-5-access-requests.md) | Access requests |
| [phase-6-comments.md](phase-6-comments.md) | Comments |

## Phases (120 minutes)

Each phase follows the order in `CLAUDE.md` (spec, model, endpoint, unit tests, integration tests), ends with the service building, starting and passing its tests, then stops for Cory. Endpoint paths in the phase files are proposals; the spec stage of each phase fixes them.

| Phase | Features | Budget |
|---|---|---|
| 1. Auth and users | Seeded account admin. Login returns a JWT. Account admin creates a user with a temporary password. Change-password endpoint and forced-change gate. Authentication middleware; "who am I". Consistent error shape. | 25 min |
| 2. Teams and membership | Account admin creates a team with its first admin. Team admin adds and removes members by email and sets role. Users list their teams; members view a team's roster. Role checks (account admin, team admin, team member). | 15 min |
| 3. Folders and documents | Create a folder or document in a team. Read an item; list a folder's children and a team's root. Read and replace document content (filesystem store). Rename. Move within the team. Recursive hard delete. Owning-team members only. | 30 min |
| 4. Sharing and inherited access | Grant an item to a team or user at read, comment or edit. List, change and revoke grants. Access resolver with folder inheritance, enforced on every phase-3 endpoint. "Shared with me" listing. | 20 min |
| 5. Access requests | A user requests a level on an item. The author or a team admin lists pending requests and approves or denies. Requesters see their own requests. | 15 min |
| 6. Comments | Add and list comments on an item. | 10 min |
| Planning hand-off | Writing this folder and the prompt section in `CLAUDE.md` | 5 min |
| **Total** | | **120 min** |

## Cut order

If time runs short: phase 6 is cut first, then phase 5. Anything cut moves to [feature-tracker.md](feature-tracker.md) and the changelog's "With more time" list. Nothing is dropped silently.

## After the 120 minutes

Inside the 3-hour box: `README.md` is written from `CHANGELOG.md`, as `CLAUDE.md` describes.

## How phases use this folder

- `CHANGELOG.md` already exists from project setup. Phase 1 starts by adding the decisions in [decisions.md](decisions.md) to it as new entries; existing entries are not touched.
- Before a phase's changelog entries are written, Cory is asked for the reason behind each of that phase's decisions marked "reason at phase start".
- Each phase file lists "spec-stage decisions". These are asked, with options and trade-offs, when that phase reaches its spec stage, and recorded in the changelog.
- Changing anything decided here is an iteration and gets its own changelog entry.

## Open items

| Item | Type | Status | Closed by |
|---|---|---|---|
| What the assessment prompt requires | question | Closed | Decided by user: prompt pasted in planning; scope is open-ended; saved in `CLAUDE.md` |
| Authentication approach | question | Closed | Decided by user: D1, D2, D3, D4 |
| How JWT, roles and access levels relate | question | Closed | Decided by user: D5 |
| Meaning of "tree" and whether access inherits | question | Closed | Decided by user: D7, D11 |
| Storage | question | Closed | Decided by user: D9 |
| Team creation and membership | question | Closed | Decided by user: D6 |
| Owning-team member permissions | question | Closed | Decided by user: D10 |
| Who shares and approves; an approved request grants the user only | assumption | Closed | Decided by user: D12, D13 (assumption stated in the question, not corrected) |
| Delete behaviour | question | Closed | Decided by user: D14 (changed from soft to hard delete) |
| Comments scope and position | question | Closed | Decided by user: D15 |
| Missing reasons for D3-D6, D10, D11, D13, D14 | question | Closed | Decided by user: "Ask me when each phase starts" |
| Spec-stage decisions listed per phase (limits, pagination, status codes, rate limiting) | question | Closed | Decided by user: this plan covers features, not implementation; `CLAUDE.md` requires each to be asked with options when its phase reaches the spec stage |
| Project scaffold exists before phase 1 | assumption | Closed | Verified 2026-12-15: `package.json`, `src/`, `tests/`, `openapi.yaml` and `CHANGELOG.md` are in the repo after the setup agent's work |
| Phase budgets fit 120 minutes | assumption | Closed | Sum of the phase table: 25+15+30+20+15+10+5 = 120; the cut order covers overrun |
| argon2id (D4) and UUID v7 (D8) are available for this project's Node version | assumption | Closed | `npm view argon2 version engines` returned 0.45.3, node >=16.17.0; `npm view uuid version` returned 14.0.3 (v7 supported since uuid 9); `.nvmrc` pins 26.15.0 |
| Only `README.md` carries the ledger; the other files in this folder are its parts | assumption | Closed | `check-plan.sh planning/README.md` printed "READY: no open items" on 2026-12-15 |
