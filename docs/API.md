# API reference

All responses are JSON. Requests with bodies use Content-Type: application/json. Errors return { "error": "message" }. Use the same-origin HttpOnly session cookie issued by registration/login. Do not put passwords or session tokens in localStorage. Mutating browser requests from another origin are rejected.

| Method | Path | Body / result |
|---|---|---|
| GET | /api/health | { status: "ok" }; public |
| POST | /api/auth/register | name, email, password (8–128 characters); 201 { user }; creates session |
| POST | /api/auth/login | email, password; { user }; rotates session |
| GET | /api/auth/me | { user }; 401 if signed out |
| POST | /api/auth/logout | { ok: true }; invalidates session and expires cookie |
| GET | /api/workspace | applications, interviews, profile, settings, categories |
| GET | /api/applications | account's application records |
| POST | /api/applications | company, role, status, appliedDate, deadline, notes; 201 record |
| GET / PUT / DELETE | /api/applications/:id | read, replace validated fields, or delete |
| GET | /api/interviews | account's interview records |
| POST | /api/interviews | company, role, round, date, time, mode, status, notes, outcome; 201 record |
| GET / PUT / DELETE | /api/interviews/:id | read, replace validated fields, or delete |
| PUT | /api/profile | name, phone, college, degree, graduationYear, location, bio, skills[]; login email derived from session |
| PATCH | /api/settings | boolean preference flags; returns saved settings |
| PATCH | /api/preparation/:categoryId/:topicId | { progress: integer 0–100 }; returns recomputed categories |

Dates use YYYY-MM-DD and interview times HH:mm. Application stages: Applied, Online Assessment, Interview, Offer, Rejected. Interview statuses: Upcoming, Completed, Cancelled. Interview outcomes are retained only for Completed records.

The frontend sends no user ID. It cannot choose the owner. Every read/write uses the current user's ID from the server-side session. Attempting to access another account's ID returns 404 without confirming it exists.

Status codes: 200 successful read/update/delete/logout; 201 created; 400 invalid request; 401 invalid or missing session/credentials; 403 cross-origin write; 404 unknown or unowned resource; 409 duplicate email; 413 oversized body; 415 wrong content type; 429 auth rate limit; 500 unexpected server error.

Database schema: users, sessions, records, preferences. Applications and interviews share an indexed records table with a kind discriminator and validated JSON payload. SQLite foreign keys ensure records belong to a valid user. Preferences are keyed by (user_id, kind). This is deliberately small for the MVP; a larger deployment may warrant distinct relational application/interview tables and explicit migrations.
