# Milestone 0–1 — source audit and acceptance checklist

Source: the user's uploaded Nexora-source-20261229-231655.zip (local PlacementPilot frontend). This is separate from the stale public GitHub commit ddfc83a. Windows baseline build succeeded and lint showed 7 warnings. Reproduced the original production build and those same 7 warnings in the working environment.

## Observed issues and implemented changes

| Area | Original code finding | Milestone change |
|---|---|---|
| Authentication | login accepted email and ignored password; registration only navigated | real user records, salted password hashes, server-verified session, logout invalidation; restore after refresh |
| Authorization | ProtectedRoute checked only React state; shared data loaded globally | API queries constrain session user ID and record kind; cross-account attempts return 404, workspace resets on account change |
| Applications | CRUD in shared browser localStorage seeded with examples | SQLite CRUD with validated company, role, stage, date and notes; server-assigned IDs; asynchronous save errors |
| Interviews | shared storage with examples, cancelled records disappeared from list | SQLite CRUD, outcomes validation; future scheduled versus past/closed list |
| Dashboard | sample user, deadlines included past/closed records | real profile name; date-aware deadline and interview counts; no fake records |
| Preparation | pre-filled artificial progress | honest zero progress, saved per topic, calculated status and category average |
| Profile | fake standalone student profile disconnected from login | actual account email (read-only); editable profile persisted per account |
| Settings | toggles written to shared storage, no real notifications/theme | persisted per user; explicit preference-only status for planned delivery/theme |
| UI | placeholder landing page, inert search/notification controls, decorative gradient | Nexora landing, honest navigation, removed inert header controls and gradient; retained existing design |
| Code quality | context hook/component export warnings and unused variable | separate context/hook modules, clean lint; React StrictMode safe fetch cleanup |
| Testing | no test script | backend API/data suite and Playwright browser scenario |
| Git | remote source was a gitlink; user fixed staging in local checkout | original source archive untouched; this delivered copy is ready for local review, not pushed |

## Verification scope

- API integration tests exercise live HTTP endpoints, isolated sessions, CRUD, input validation, ownership attacks, database persistence and token/password storage.
- Dashboard utility tests use fixed dates and check that expired and closed records are excluded from upcoming counts.
- Browser scenario exercises protected routes, signup, applications/search/filter/edit/delete, interviews/edit/delete, preparation, profile, saved preferences, account isolation, page refresh, logout, invalid login, valid login and restoring the protected route.
- Build validates production bundles; lint checks static code quality. Neither alone proves correctness.

See the test output for actual counts. Test cases run against synthetic data only. Remaining validation: keyboard navigation/accessibility, multiple viewport sizes across real devices, production HTTPS cookies, hosting persistence, high-concurrency testing, account recovery, alert delivery and deployment. No production claim is made.

## Acceptance before deployment

1. User confirms the ZIP builds and all tests pass on their Windows machine.
2. User confirms the existing local source and original browser-storage data are backed up.
3. Review any legacy localStorage import on a verified, explicit account-by-account basis (never silently assign shared demo data).
4. Review configuration, rate limiting, secret handling, production headers, backup/restore, accessibility and security.
5. Commit the validated changes to the original repository, then deploy and test the deployed URL.
