# Learn while building Nexora

## Lesson 1: UI is not authentication

Before this milestone, Login called login(email) without verifying the password. A route guard only decided which screen to show. It did not stop someone from reading the shared browser storage.

Now React calls /api/auth/login with email and password. The server checks the salted scrypt hash, creates a random session token and sets a cookie JavaScript cannot read. When the browser refreshes, /api/auth/me restores the account. Logout revokes the session. The server, not a React component, decides who may use each API route.

## Lesson 2: Trace saving an application

1. AddApplication.jsx collects the form fields.
2. useAction prevents duplicate submit and catches failed requests.
3. useApplications exposes createRecord from WorkspaceProvider.
4. api.js sends POST /api/applications with JSON and same-origin credentials.
5. server/app.mjs resolves the authenticated user from the session cookie.
6. server/domain.mjs validates strings, dates and status values.
7. SQLite inserts the record with the authenticated user's ID.
8. The API returns the saved record (including its server-generated ID).
9. React updates context only after that confirmation, then navigates to Applications.

On a network or validation failure, the form stays open and shows the error instead of pretending the save happened.

## Lesson 3: Authentication vs authorization

Authentication means identifying the account. Authorization means deciding what that account can access. If a user changes /applications/17 to /applications/18, React cannot be trusted to enforce ownership. The SQL query uses all three fields: record ID, record kind and authenticated user ID. Even if user B guesses user A's record ID, the query returns no result. The API responds 404.

## Lesson 4: Verification layers

- Production build: catches broken imports and bundling.
- Lint: catches certain structural and style problems.
- HTTP/API tests: check business logic, failure cases, persistence and ownership.
- Browser E2E: checks real routes, forms, context synchronization, page refresh and controls.
- Deployment smoke test: checks the actual hosted URL and environment (still pending).

## Practice

Open server/app.mjs and identify where the user ID comes from. Find the SQL SELECT in getRecord. Explain why a client-supplied userId must never be used for authorization. Then trace the edit flow from EditApplication.jsx into workspace.js and WorkspaceProvider.jsx. This is a useful project discussion for placement interviews.

Do not claim AI or auto-apply functionality yet. Add it after the reliable, deployed core is proven.
