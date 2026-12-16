# FLUX AutoUpgrade AI | Developer build

Local training environment for the 56-screen Next.js design. Use only synthetic customer data. Express serves a single training tenant and branch. UI01 through UI56 use the original screen frames, navigation and headings. The shared Live component renders inputs, action buttons and results from the API contract. It replaces sample transaction content. Mockup controls with no supported API are not active transactions. The alternate previews and demo routes are separate. Results use JSON and a filterable table for list responses.

## QA repair build, 16 December 2026

Read FLUX-QA-Status.csv first. Only local testing with synthetic data is approved. No live rollout. The 97 baseline tables and all 118 paths and methods are unchanged. PATCH /drafts/{id} now accepts a nonempty subset of its three fields. Both contracts include this change.

- Use a clean development database. The six-item training checklist remains the default. To exercise the SRS checklist, set FLUX_INSPECTION_TEMPLATE=srs before first seed and choose checklist version 2 in UI25. Both runs used synthetic evidence. A seeded policy stays bound to its original version.
- UI23 saves edits to an existing draft after a 1.2 second pause. Load or create the draft first. Wait for the saved revision before navigating. A stale edit requires reloading the draft. Use a list suggestion or the correct authorized record ID for other operations.
- FLUX_REFERENCE_MAX_AGE_DAYS is the inclusive UTC age in days. Leave unset pending decision D02. Only same-day training references pass by default. The policy calculator and unit tests demonstrate approved rule inputs. No commercial rates were inferred.
- UI54 template submissions enter UI53 for independent manager approval. Only the highest approved revision in effect for each purpose and language appears. Legacy entries without a reviewed version stay inactive.
- Use UI45 to list the two generated offer files after posting. Download each file with the posting account. PDFs are training copies. Rendering is local and synchronous. Real uploads remain quarantined.
- Reviewed market pricing, customer identity, live callbacks, real transfer and retention authority are outstanding. No secrets or real customer records are included.

## Verification

BROWSER-RESULTS.csv records observed HTTP statuses by operation across isolated browser runs. A successful response confirms that one tested request completed. This does not establish all authorization combinations, provider integrations or field semantics. tests/business.mjs checks a trade-in including stale revisions, missing evidence, six findings, credit, schedule, offer balance, simulated handoff and accepted case state. It also exercises management workflows, uploads, exports and role changes. Tests use synthetic data and can alter or disable training accounts. Use an empty disposable instance.

The browser suite exercised 112 distinct contract operations successfully. All 56 screens were checked for their operation choices. See backend/SERVICE-MAP.csv for the 44 architecture entries, CONNECTIONS.csv for UI mappings and ERD.csv for the 97 baseline tables. Login uses role keys. OIDC, payment callbacks, actual AI inference, malware clearance and ownership completion remain unavailable. No live payments, customer messages or legal transfers are sent. Resale requires an eligible delivery. Test fixtures cannot authorize ownership.

## Environment

Node 24 reads backend/.env on npm start and npm run worker. Copy backend/.env.example to backend/.env for local overrides. Keep it private. No provider variables are consumed because approved adapters and settings were not supplied. Setting a URL alone cannot enable a disabled route. The API refuses production mode.

## Run with Node 24 and npm

From the extracted FLUX folder, use two terminals.

```sh
cd backend
npm ci
npm test
npm start
```

```sh
cd frontend
npm ci
npm run build
npm start -- -H 127.0.0.1
```

Open http://127.0.0.1:3000/staff-sign-in. In a separate terminal run `cat backend/.training-keys/S` from FLUX (Windows PowerShell uses `Get-Content backend/.training-keys/S`). Paste the key, select Sales and connect. The server generates separate private role keys on first start. Use only the file matching your authorized role. See backend/SECURITY.md and backend/ACCESS-MATRIX.csv. Sessions expire after one hour. The browser uses an HttpOnly cookie. Sign out when finished. Use separate browser contexts for different staff roles. Never expose either server publicly.

With no DATABASE_URL, PostgreSQL runs locally through PGlite with a single connection. Records persist in backend/.data-services. Only one server can open that directory. Tests use a separate in-memory database. Do not use this build with existing dealership data.

## Standalone PostgreSQL

Create an empty development database. Create a dedicated login named flux_app with a password and no elevated privileges. As database owner run `psql -d flux_training -f setup.sql` from backend, substituting your database name. This loads 001 and 002 (97 ERD tables) and 003 (auxiliary records for ownership evidence, pre-offer settlement, training file bytes, requests, jobs and receipts). The first two SQL files are the original baseline. Use a fresh database only. Set DATABASE_URL to the connection URI for flux_app before npm start. Startup seeds a synthetic tenant when absent. Script 005 adds review and worker indexes. Script 004 adds the branch-brand bindings. Keep .training-keys/encryption private and separate from the role credentials. No production secret management is included.

## Exercise a trade-in

Expand Trade-in walkthrough on the screen. Use its links in sequence within one tab. The role letter alongside each link identifies the training account required. Use Switch role with the corresponding role key. The form clears saved references when switching roles. Copy the case, inspection, valuation, task, approval, stock reservation and finance review IDs needed at each handoff before changing roles. Enter them manually in the receiving form. Read the HTTP status and result before advancing. Use a distinct vehicle key for each run. The following revision values assume the standard path.

| Screen | Role | Action |
|---|---|---|
| UI18, UI20, UI19 | S | Register a sample customer, then a vehicle with a unique key, make, model, year and trim. Create ownership using the supplied fixture proof. |
| UI24 | S | Submit the intake with service history, accident history and odometer in km. Use the seeded standard campaign. |
| UI25 | I | Start checklist 1. Submit findings six times in the same form. Front, rear, left, right, cabin and odometer advance automatically. Use 90 for each condition score. Case revision stays 2. |
| UI26 | I | Sign with all six sample evidence IDs, revision 2. Real uploads remain quarantined. |
| UI29, UI30 | I | Enter a synthetic reference with matching trim, source, rights reference and 50000.00 QAR. Calculate at case revision 3. The sample formula subtracts 1000 plus 100 per condition point below 100, floored at zero. Expected credit is 48000.00. |
| UI31, UI32 | M | Submit the valuation and approve the task with a reason, credit 48000.00. Use revision 1 for each. |
| UI34 | V | Reserve the seeded stock unit for 24 hours. A second active hold is blocked. |
| UI37 | F | Verify 1000.00 in settlement with a synthetic reference and reason at case revision 6. |
| UI39 | S | Generate at revision 6 with 500.00 fees and expiry within 24 hours. The balance is 110500 + 500 + 1000 − 48000 = 64000 QAR. Load the offer to save the snapshot digest. |
| UI46, UI40 | S | Post the digest, confirm a simulated handoff and record acceptance. Offer revision remains 1 because state changes preserve the immutable price revision. |
| UI43 | S | Load the case timeline and check accepted status. The simulation cannot transfer ownership. |

The single seeded stock unit remains reserved after acceptance. For another independent run use a separate training database or, with the server stopped, move .data-services to a backup location and start with a fresh tab.

## Integration and verification

- backend/COVERAGE.md lists all 118 contract operations, including four disabled operations. Remaining handlers vary in scope. See backend/contracts.json for the design contracts, roles and fields. Some responses contain raw camelCase values instead of the full presentation projections. Search and pagination are basic. The API dispatch uses the stable array positions. Keep frontend/design/api.json synchronized.
- backend/test.js gives executable HTTP examples for the trade-in path, rejected permissions, replay, stale revisions, evidence and list reads. The server mounts /api/v1. Training login is POST /dev/login with role and secret. Non-browser test clients send Authorization Bearer, X-CSRF-Token and a unique Idempotency-Key per write. Reuse the same key and body for an exact retry. Supply If-Match where listed. Check the latest revision following conflicts.
- frontend/tests/live.mjs checks a browser create/read and HTTP rendering of all 56 pages. Start both apps first. From frontend set BASE_URL=http://127.0.0.1:3000 and CHROMIUM_PATH to a local Chromium executable and run node tests/live.mjs. Run only in an isolated test environment. This writes one sample customer.
- Next.js forwards /api/v1 to localhost port 4000. Backend files server.js, database.js, actions.js and offers.js handle authentication and routing, scoped transactions, case management and offer operations respectively. Sequelize uses models/catalog.json. Never use sync({force:true}) on this schema.

## Service implementation

Read backend/SERVICES.md and backend/SERVICE-MAP.csv before testing. Run npm test in backend. This build requires fresh training data. OIDC, payment callbacks, AI inference and legal handover completion remain disabled. Use synthetic data only.

## Reproduce browser checks

Start the local frontend and API as described above. In frontend, use BASE_URL=http://127.0.0.1:3000 and set CHROMIUM_PATH to your installed Chromium executable. Run node tests/connection.mjs and node tests/live.mjs. These exercise session revocation and creation, customer reads and all 56 operation selectors.

For the extended suite, use a separate empty standalone PostgreSQL database on 127.0.0.1 with setup.sql applied. Use the same local DATABASE_URL for backend and the test process only. Start backend with FLUX_EXTERNAL_WORKER=1 and no other worker. From frontend run the command below with the same worker setting and browser variables. The test harness invokes the server worker directly to force a failed report and recovery. It seeds a synthetic AI review and a billing discrepancy. The actual review actions run through Chromium.

```sh
FLUX_TEST=disposable-browser FLUX_EXTERNAL_WORKER=1 node tests/business.mjs
```

Set ALTERNATE_APPROVAL=1 on a second clean run to use the valuation decision route in place of the task decision route. A new database is needed per run. Do not use these tests with real records. Only tests/connection.mjs, tests/live.mjs and tests/business.mjs target the connected routes. Earlier design tests target the mockups. Run npm test from frontend with BASE_URL and CHROMIUM_PATH set while both servers run.
