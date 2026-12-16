# Phase 5: Access requests

**Budget:** 15 minutes. **Decisions:** D12, D13. **Needs:** phase 4. **Cut second** if time runs short.

## Goal

A user who has an item's ID but not enough access can ask for it, and the item's author or a team admin can approve or deny.

## Features

- A signed-in user requests read, comment or edit on an item by its ID, with an optional message.
- The item's author or an admin of the owning team lists the pending requests on an item.
- Approving a request creates a grant for the requesting user (not their team) at the requested level.
- Denying a request creates nothing and records the outcome.
- A requester lists their own requests and each one's status (pending, approved, denied).
- At most one pending request per user per item.

## Access rules

| Action | Who |
|---|---|
| Request access | Any signed-in user |
| List requests on an item, approve, deny | The item's author or an admin of the owning team |
| List my requests | The requester |

A requester can never decide their own request.

## Proposed endpoints

| Method and path | Purpose |
|---|---|
| `POST /items/{id}/access-requests` | Ask for a level on an item |
| `GET /items/{id}/access-requests` | Pending requests on the item |
| `POST /access-requests/{id}/approve` | Approve; creates the user grant |
| `POST /access-requests/{id}/deny` | Deny |
| `GET /access-requests/mine` | The caller's requests and their status |

## Test scenarios

Unit:

- A request can move from pending to approved or denied, and not out of either.

Integration (real HTTP):

- A user with no access requests read, an admin approves, and the user can then read the item.
- A request for edit, once approved, lets the user replace content.
- A denied request leaves the user with no access.
- An approved request on a folder gives access to what is inside it.
- An owning-team member who is neither author nor admin gets 403 on approve and deny.
- The requester gets 403 or 404 on approving their own request.
- A second pending request for the same item by the same user is rejected.
- Approving or denying a request that is already decided is rejected.
- `GET /access-requests/mine` shows only the caller's requests.
- Deleting an item removes its requests.

## Spec-stage decisions

- The request endpoint tells a user with no access whether an item ID exists (201 or 404). Accept this, or always answer the same way. It is on the feature tracker as a known trade-off.
- Whether the approver may grant a lower level than was requested.
- Whether a user who already has the requested level, or a member of the owning team, may file a request.
- Whether a denied user may ask again.

## Done when

The service builds and starts, tests for phases 1 to 5 pass, the changelog has entries for D12 and each spec-stage decision, and Cory has seen the changes and test output. If this phase is cut, it is added to [feature-tracker.md](feature-tracker.md) and the changelog.
