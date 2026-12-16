# FLUX access control

This package is for isolated training. Never use production identities, documents or customer records. The browser uses a one-hour Secure, HttpOnly, SameSite Strict cookie. The CSRF value and reference IDs remain in session storage. Test clients outside the browser use a bearer credential. Each training role represents one synthetic person. A host operator with access to the credentials directory can act as every training role.

## Permission evaluation

1. The API limits requests and login attempts, applies Helmet, rejects cross-site browser requests, validates JSON inputs and checks the CSRF header on writes. File requests require authorization before multipart processing. A second check runs in the write transaction.
2. Resolve the token hash, expiry, revocation, account version, enabled tenant, membership, session role and specific branch-brand assignment. The server chooses the workspace. Client-supplied scope headers cannot grant access.
3. RBAC requires an active role grant, an operation allowed by the contract and the corresponding database permission. RBSC requires an active membership-to-brand assignment plus a branch-brand scope grant for that exact operation. Missing or expired grants deny access. UI09 onward also checks subscription dates and state. Provider-only endpoints remain disabled.
4. PostgreSQL enforces tenant and branch row policies where defined. The API filters business entities through flux_api.bindings. New rows receive a binding in the same transaction. Untagged business data is invisible. Shared roles, permissions, plans and subscriptions are tenant-level. Brand is the dealership's operating brand, independent of a trade-in vehicle's make.
5. Sales can read shared workspace cases but must own a case for cancellation, offer creation, posting, handoff and responses. Drafts, notifications and downloadable files have separate ownership checks. Managers must be independent of the evaluator and within the approval task window, policy credit limit and minimum margin. The training margin uses market reference minus approved credit. Confirm the production formula before deployment.
6. Successful logins, reads and writes create audit rows. Denials emit request ID, time, route pattern and status to stderr. No persistent external log sink is configured. Login attempts are rate limited per server process. Read the operation matrix alongside COVERAGE.md. Conditional means subject to all checks, never a guarantee of implementation.

## Developer checks

Run npm test from backend. Tests use isolated PGlite instances. Review security.test.js and test.js. The CSV records intended access for 13 roles across 118 operations. Individual positive and negative combinations are not exhaustively tested. The UI checks permissions received at login. Server decisions are refreshed on each request. Refresh the session after changing grants. The server pins the contract hash because handlers use ordered array indices. Review the dispatch table, role matrix and tests before changing it.

Roles are S sales, I inspector, M manager, H inspection supervisor, F finance, V inventory, O operations, A admin, U audit, D privacy, L reconciliation, B tenant billing and X platform. X has no universal bypass.

## Deployment boundaries

Use a fresh training database. Do not auto-tag existing data. An upgrade requires a reviewed mapping of each record, including parent-child relationships, to its dealership, branch and operating brand. Script 004 creates bindings only. It does not migrate legacy users or grants. Keep the PostgreSQL login separate from the schema owner and deny superuser and BYPASSRLS privileges. The training login can seed tables and has broader database permissions than a production runtime should have.

Before production replace role files with individual identities, OIDC and MFA. Extend access workflows to real identities, multiple workspaces, field-level policies, separate provisioning credentials, external audit retention, key rotation, secure document scanning and distributed throttling. Verify proxy configuration and test concurrent access changes. The original demo UI uses synthetic local data. The primary connected routes use these checks. No claim of production certification or independent security review is made.
