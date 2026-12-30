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

React and the existing screens remain in place. Auth and workspace contexts coordinate API requests. A Node HTTP API validates every write, derives ownership from the session, and stores records in SQLite locally or PostgreSQL when DATABASE_URL is configured. Both use parameterized queries. Passwords are salted and hashed with scrypt. Random opaque session tokens are sent in HttpOnly/SameSite cookies; only their SHA-256 hashes are stored. See [API contract](docs/API.md), [audit](docs/AUDIT.md) and [learning notes](docs/LEARNING.md).

The local SQLite database is created automatically in `data/nexora.sqlite` (ignored by Git). The hosted PostgreSQL database is separate; no local records are automatically imported. Do not commit this file or environment secrets. A new account is necessary; legacy localStorage entries are not automatically imported because older versions were shared across demo logins. Do not clear your existing browser's data before recovering any real records.

## Tests

```powershell
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
npm run test:ui
```

The unit/API suite uses isolated temporary or in-memory databases. The browser suite builds the production frontend, starts an ephemeral local server against an in-memory database, and uses synthetic test users. It does not use your local account or database. If you already have an appropriate Chromium binary, set PLAYWRIGHT_CHROMIUM_EXECUTABLE to its absolute executable path.

## Hosted portfolio demo

Nexora v1.1 includes PostgreSQL support, a Render Blueprint, verified TLS database configuration, production-only HTTPS cookie/origin security and database health checks. GitHub Actions runs the same API contract against SQLite and a real PostgreSQL service, plus functional browser and responsive UI tests. The live deployment is still pending.

Follow [deployment and live verification instructions](docs/DEPLOYMENT.md). A hosted free-tier demo is not a production SLA. Never commit the database URL or use a local SQLite file on a host with ephemeral storage.

Configuration: PORT (3001 locally), HOST (127.0.0.1 locally), NEXORA_DB (local SQLite file), DATABASE_URL (PostgreSQL), NODE_ENV (production requires PostgreSQL and HTTPS), APP_ORIGIN (explicit HTTPS origin or Render-provided external URL), SECURE_COOKIES (optional locally, enforced in production).

## Repository structure

- `src/pages/` — original React pages, now connected to server-backed flows
- `src/context/` — session and workspace providers/hooks
- `src/lib/` — API client, action status and derived dashboard metrics
- `server/` — HTTP API, validation, SQLite/PostgreSQL persistence and deployment configuration
- `tests/` — API/data tests and browser scenario
- `docs/` — audit, API and learning notes

The old root `features/` and `routes/` scaffolds are kept in this copy for recovery only; the active app uses `src/`.

## Next milestone

First merge the verified PostgreSQL integration and deploy the free-tier portfolio demo. Verify that data persists after redeploying before adding resume intelligence or job discovery.
