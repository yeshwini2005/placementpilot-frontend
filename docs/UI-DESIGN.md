# Nexora — visual redesign (30 December 2026)

This is a **frontend-only overlay** for the verified Nexora MVP. It does not include or replace package.json, package-lock.json, server code, the SQLite database, existing API tests or the original browser E2E test.

## Design identity

A calm, professional career workspace with a warm-neutral canvas and an evergreen primary accent. No blue/violet shimmer, gradients, glowing effects, artificial metrics or made-up notifications.

| Role | Color |
|---|---|
| Canvas | #F7F7F3 |
| Surface | #FFFFFF |
| Primary | #365B41 |
| Deep accent | #294A33 |
| Border | #E1E2D9 |
| Main text | #1E2D24 |
| Muted text | #596459 |
| Applied stage | muted sage |
| Assessment stage | muted gold |
| Interview stage | clay |
| Offer stage | forest green |
| Rejected stage | muted rose |

The app uses installed system fonts, clear typographic hierarchy, 8–14px radii, subtle borders, purposeful icons, consistent spacing, and compact status labels. Tailwind's inherited indigo/slate/violet/blue class names now map to the earthy theme, so the existing forms, preparation, profile, settings and detail views inherit the visual system without changing their data flows.

## Product UI changes

- Sidebar and header: clearer information hierarchy, active-state indicator, account initials, accessible mobile drawer and keyboard Escape dismissal.
- Dashboard: real metrics, proportional status composition (zero records stays empty), upcoming dates, recent application links, preparation progress, and functional action buttons. Dashboard overall preparation uses the existing preparation page's average of category scores.
- Trackers: responsive list/table layouts, search and status filtering, real counts and appropriate empty states. Future interviews are separated from previous/cancelled rounds.
- Login/register: polished split layout, useful copy, labeled fields, native autofill, password visibility control, validation and request error feedback.
- Landing page: product purpose and links to sign in and create an account; no unimplemented feature claims.
- Mobile: priority content appears before history, and lists stack rather than forcing a horizontal page scroll.

The preview screenshots use temporary example records in an isolated test database. They are not part of your real account and nothing seeds those records in the production application.

## Apply safely

Extract the overlay in a separate directory. From PowerShell:

```powershell
$patch = "$HOME\Nexora-UI-Redesign"
$project = "$HOME\Nexora-MVP-Milestone-1"
Copy-Item -Path "$patch\*" -Destination $project -Recurse -Force
Set-Location $project
npm test
npm run lint
npm run build
npm run test:e2e
node --test tests/ui-design.e2e.mjs
npm start
```

The overlay adds three reusable components and updates the six primary screens, the application shell, global style and icon. It adds only this documentation and a responsive E2E test; your audited dependency lockfile and locally repaired persistence test remain untouched. Stop any existing server before restarting. Keep the verified MVP backup in case you want to return to the original UI.

## Verification

The work was built and tested in the shared development copy:
- Build: passed; lint: zero warnings and zero errors.
- Existing API suite: 11/11 passed.
- Existing browser E2E scenario: passed.
- New UI browser E2E scenario: passed, including page-width checks at 320px, 390px and 1440px across dashboard, trackers, preparation, settings, profile and add forms; mobile navigation, Escape dismissal, password visibility and consistent progress.
- Desktop/mobile screenshots reviewed in headless Chromium.

The user's Windows dependency versions were updated separately after the earlier milestone; this overlay does not contain those package files. Rerun the build and both browser tests against the actual Windows project before integrating into Git. Full keyboard/accessibility review, browser-device matrix, dark mode and notification delivery are not implemented or certified by this work.
