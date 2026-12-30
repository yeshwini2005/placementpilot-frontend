# Verification record — 29 December 2026

Executed in the development workspace using Node.js v24.24.0 and npm 11.21.3 against the upgraded source.

| Verification | Result |
|---|---|
| Original uploaded production build | Pass |
| Original uploaded Oxlint | 7 warnings, 0 errors |
| Updated API/data/metrics tests | 11 passed, 0 failed |
| Updated Oxlint | 0 warnings, 0 errors |
| Updated Vite production build | Pass (1833 modules transformed) |
| Updated Chromium browser E2E | 1 scenario passed, 0 failed |

The full end-to-end scenario uses actual Chromium and a temporary local Node/SQLite server, not mocked API responses. Standard Playwright browser downloads were blocked in this workspace; the test was executed against an available headless Chromium executable using PLAYWRIGHT_CHROMIUM_EXECUTABLE. On Windows install the standard Playwright browser or supply a compatible local executable.

The E2E scenario verifies the UI against the API and includes a second independently authenticated browser context. The API suite additionally verifies direct cross-user read/update/delete attempts, invalid data, CSRF-origin rejection, actual database reopening, salted-hash/token storage and date-aware dashboard calculations. Test data is synthetic.

Not yet verified: user-machine execution of the upgraded source, mobile viewport/accessibility suite, public hosting, TLS termination, production security review, recovery flow and actual reminder delivery. Settings store preferences only. No remote Git changes have been made.

## Windows verification - 30 December 2026

- Node.js v26.15.1
- Vite v8.4.6
- API tests: 11/11 passed
- Functional browser test: passed
- Responsive UI test: passed
- Lint: 0 warnings and 0 errors
- npm audit: 0 reported vulnerabilities
- Production build: passed
- Verified after integration into the original Git repository.


## v1.1 PostgreSQL deployment preparation — 30 December 2026

Base: user-provided Git archive at c8e8097c3cf0574ed358f515c326e765cba3b197.
Executed with Node.js v24.24.0, npm 11.21.3, Vite 8.4.6, PostgreSQL 17.12
(a temporary real local server), and actual headless Chromium.

| Verification | Result |
|---|---|
| SQLite API/data/config/metrics | 15/15 passed |
| PostgreSQL API/data/config/metrics | 15/15 passed |
| Browser functional test with SQLite | 1/1 passed |
| Browser functional test with PostgreSQL | 1/1 passed |
| Responsive UI test | 1/1 passed |
| Production frontend build | Passed |
| npm run lint | Exit 0 |
| npm audit --audit-level=high | 0 reported vulnerabilities |

Total: 33 successful test executions across two database engines and browser
scenarios (15 contract cases are deliberately repeated against both engines).
The PostgreSQL server and browser binary used for verification lived outside
the project; they are not dependencies of the deployed application.
GitHub Actions is updated to provision a disposable PostgreSQL service and run
both functional browser variants. The updated workflow has not yet run on
GitHub's hosted runner. Render/Neon deployment, live TLS behavior, live
persistence across redeploy, and independent security review remain unverified.
Existing local data is not copied into a hosted database.
