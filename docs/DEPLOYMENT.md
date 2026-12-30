# Nexora v1.1 — hosted portfolio demo

This version keeps SQLite for local development and adds PostgreSQL for hosting.
The frontend, URLs, and account/workspace API contract are unchanged. A hosted
service must use PostgreSQL; it refuses to start with an ephemeral SQLite file.
Existing local SQLite files are untouched. Hosted storage starts empty; accounts
and records are **not automatically imported or synced**.

## Before deployment

1. In the repository, create a feature branch, apply the changes, and run
   `npm ci`, `npm test`, `npm run lint`, `npm run test:e2e` and
   `npm run test:ui`.
2. Open a pull request. GitHub Actions must pass the same 15 API/data/config
   cases against both SQLite and a disposable PostgreSQL 17 service, plus both
   database-backed browser runs and the responsive UI check.
3. Merge to main only after all checks pass. Never commit credentials.

## Create a Neon database

- Sign in at https://neon.com/ and create a free PostgreSQL project (choose
  Singapore or the closest available region to the Render service).
- Open **Connect**, select the dedicated database and role, and choose a direct
  (non-pooled) connection string. The server maintains a small pool itself.
- Use a dedicated empty Nexora database. Tables initialize at startup.
- The complete PostgreSQL URI is a secret. Paste it directly into Render's
  DATABASE_URL field, not chat, screenshots, source files, or GitHub.
- The deployment config enforces sslmode=verify-full and secure cookies.
  Neon requires TLS; see https://neon.com/docs/connect/connect-securely.

## Create a Render web service

Deploy the repository as a single Node web service, not a static site.
Open https://dashboard.render.com/ and connect GitHub, granting access only
to the Nexora repository if possible. Verify free usage at setup.

Option A: select **New → Blueprint**, choose the merged repository and main
branch, review the included render.yaml (one free service, Singapore,
no paid disk/database), and supply DATABASE_URL in the dashboard.
Only apply if the preview shows a free service. If a name or region is
unavailable, use option B.

Option B: **New → Web Service** with these values:

| Setting | Value |
|---|---|
| Repository | yeshwini2005/placementpilot-frontend |
| Branch | main |
| Runtime | Node |
| Name | nexora-yeshwini (or another available name) |
| Region | Singapore / nearest Neon region |
| Instance | Free |
| Build Command | npm ci --include=dev && npm run build |
| Start Command | npm start |
| Health check path | /api/health |
| Auto-Deploy | After CI Checks Pass |
| NODE_VERSION | 26.15.1 |
| NODE_ENV | production |
| DATABASE_URL | secret Neon direct connection URL |

Hosting provides PORT and RENDER_EXTERNAL_URL automatically. Production
binds to 0.0.0.0, requires HTTPS public origin and verified TLS to PostgreSQL.
For a custom domain, explicitly set APP_ORIGIN to the full HTTPS origin.
Do not disable certificate verification, set SECURE_COOKIES=false, or store
DATABASE_URL with a VITE_ prefix (Vite exposes such variables to browser code).

## Verify after deployment

- Open the Render URL and /api/health; API health should return 200 and
  {"status":"ok"} when the database is reachable, 503 if unavailable.
- Register two synthetic accounts (do not use real credentials reused elsewhere).
- Check protected routes, application/interview CRUD, preparation, profile,
  settings, refresh, logout, and login.
- Confirm two accounts cannot see one another's records.
- Redeploy, sign in with the first synthetic account, and confirm data survives.
- Check browser network responses for Secure, HttpOnly, SameSite=Strict cookies,
  HSTS and Content-Security-Policy. Confirm the browser has no CSP failures.
- Confirm no secrets appear in browser JS, deployment logs, or the repository.
- Keep the deployment link and document results. Do not claim live verification
  until these checks actually pass.

## Run real PostgreSQL tests locally (optional)

If you have a disposable local PostgreSQL instance, create an empty database
and run (PowerShell):

```powershell
$env:TEST_POSTGRES_URL = "postgres://test:<password>@127.0.0.1:5432/nexora_test"
npm run test:postgres
npm run test:e2e
Remove-Item Env:TEST_POSTGRES_URL
```

The tests require loopback, create random isolated schemas, and remove only
those test schemas. Never run them against a real user database. CI provides its
own temporary PostgreSQL service. Without TEST_POSTGRES_URL, browser tests use
SQLite. The local production-style build still runs with npm start and SQLite
if NODE_ENV is not production and DATABASE_URL is absent.

## Limits and remaining risks

Render's free web service can sleep, restart, or be suspended within free-tier
limits. Neon free storage/compute/transfer limits also apply. This is appropriate
for a portfolio demo, not an always-available production service or critical
student data. Usage must be monitored and data backed up before wider use.
Do not add a payment method or upgrade without reviewing the cost.

The existing in-memory auth rate limit is per socket IP, which can group users
behind a proxy; it is not distributed abuse protection. Email verification,
password recovery, account deletion, privacy controls, database backup/restore
procedures, and production penetration testing remain future work.
Do not invite external users to submit sensitive personal data yet.

Provider documentation:
- https://render.com/docs/free
- https://render.com/docs/web-services
- https://render.com/docs/deploys
- https://render.com/docs/blueprint-spec
- https://neon.com/docs/introduction/plans
