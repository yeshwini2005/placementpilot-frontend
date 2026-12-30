# Nexora

Nexora is a private placement tracker for students. This milestone upgrades the original PlacementPilot React application into a locally runnable, database-backed MVP without replacing the original interface or routes.

## Run on your computer

Requirements: Node.js 24 or newer, npm. No API keys, external database, or paid service are required.

From this project directory in PowerShell:

```powershell
node -v
npm ci
npm test
npm run lint
npm run build
npm start
```

Open **http://127.0.0.1:3001**. Register a new account using a password of at least eight characters. Stop the server with Ctrl+C.

Development mode (two terminals):

```powershell
# Terminal 1
npm run server

# Terminal 2
npm run dev
```

Open the Vite URL printed in Terminal 2. The Vite development proxy forwards /api requests to port 3001.

## Current functionality

- Real registration, login, session restoration and logout.
- User-isolated application and interview CRUD, search/filter, and stage tracking.
- Dashboard counts and current deadlines calculated from actual records.
- Topic-by-topic preparation progress, personal profile and saved preference flags.
- New accounts have no fake applications or interviews; study topics start at 0%.

Notification delivery, dark theme, password reset, resume/ATS AI, job aggregation, quick apply and live deployment are **not implemented**. The settings page explicitly identifies preferences whose corresponding feature is planned.

## Why this architecture?

React and the existing screens remain in place. Auth and workspace contexts coordinate API requests. A Node HTTP API validates every write, derives ownership from the session, and stores records in SQLite using parameterized queries. Passwords are salted and hashed with scrypt. Random opaque session tokens are sent in HttpOnly/SameSite cookies; only their SHA-256 hashes are stored. See [API contract](docs/API.md), [audit](docs/AUDIT.md) and [learning notes](docs/LEARNING.md).

The database is created automatically in `data/nexora.sqlite` (ignored by Git). Do not commit this file or environment secrets. A new account is necessary; legacy localStorage entries are not automatically imported because older versions were shared across demo logins. Do not clear your existing browser's data before recovering any real records.

## Tests

```powershell
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

The unit/API suite uses isolated temporary or in-memory databases. The browser suite builds the production frontend, starts an ephemeral local server against an in-memory database, and uses synthetic test users. It does not use your local account or database. If you already have an appropriate Chromium binary, set PLAYWRIGHT_CHROMIUM_EXECUTABLE to its absolute executable path.

## Production readiness

For local development, cookies work over HTTP. Before exposing Nexora publicly, deploy behind HTTPS, set SECURE_COOKIES=true, use a persistent database volume and backups, configure HOST/PORT for the hosting environment, and review abuse protection, security headers, recovery/password verification, monitoring and accessibility. Current account rate limiting is in-memory and per socket IP; it is not a comprehensive production protection. Do not market the app as fully secured or deployed yet.

Configuration variables: PORT (3001), HOST (127.0.0.1), NEXORA_DB (data/nexora.sqlite), SECURE_COOKIES (false locally).

## Repository structure

- `src/pages/` — original React pages, now connected to server-backed flows
- `src/context/` — session and workspace providers/hooks
- `src/lib/` — API client, action status and derived dashboard metrics
- `server/` — HTTP API, validation, SQLite persistence and server entry
- `tests/` — API/data tests and browser scenario
- `docs/` — audit, API and learning notes

The old root `features/` and `routes/` scaffolds are kept in this copy for recovery only; the active app uses `src/`.

## Next milestone

After confirming this source runs locally, integrate it into your existing Git repository on a separate branch, validate the migration, and commit the tested baseline. Then add in-app reminders (real date-driven alerts), deployment configuration and a portfolio demonstration.
