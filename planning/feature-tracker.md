# Feature tracker

Known gaps that are accepted for the assessment, and features left out of the 2-hour build. This file seeds the README's "what I would change or add with more time" section. Items are added here whenever a phase cuts or defers something.

## Known security gaps (flagged deliberately)

| Gap | What production would do | Decision |
|---|---|---|
| Built-in password auth is basic. | Use Auth0 or a cloud IAM behind the same authentication middleware. | D1 |
| A bootstrap account admin is seeded. | Run a bootstrapping process and disable the root admin after initial deployment. | D2 |
| One shared HS256 signing secret, no refresh tokens, no token revocation. A stolen token works until it expires (1 hour). | Left to the hosted identity provider. | D1 |
| Document content sits on the local filesystem without encryption at rest. | Object storage (GCS or S3) with a managed key service. | D9 |
| SQLite holds the transactional data. | Postgres. | D9 |
| Deletes are permanent and recursive; one call by a user with edit access removes a whole folder. | Trash with restore. | D14 |
| The access-request endpoint confirms whether an item ID exists to a user with no access to it. | Decide at the phase 5 spec stage whether to accept or hide this. | D12 |
| Login attempts are not rate limited, so passwords can be guessed without limit. | Limit the rate at an API gateway in front of the services. | Phase 1 spec |
| Uploaded files are not scanned, and their type is whatever the uploader says. Only common images are shown in the browser; the rest are downloads. | Check the real type, scan for malware and serve files from a separate domain. | Phase 3 spec |

## With more time (not built)

- Trash and restore for deleted items, with a time to live after which they are permanently removed.
- A more comprehensive sharing feature: who can share what, a single place to see and remove all of someone's access, and a way for users to see everything they have access to.
- Audit log of grants, approvals, deletes and membership changes.
- Optimistic concurrency on document edits, so two editors cannot overwrite each other unnoticed.
- Document version history.
- Clean-up of content files left behind by a failed save or delete.
- Search, filtering and tags.
- Comment edit, delete and threads.
- User deactivation and admin password reset.
- Team hierarchy.
- Scopes in the JWT, including account admin, for stateless authorization and for the UI.
- Registration by email instead of temporary passwords.
- A forced password change for the seeded account admin.

## Cut during the build

Nothing yet. If phase 6 or phase 5 is cut for time, it is listed here with the reason.
