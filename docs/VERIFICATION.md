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

