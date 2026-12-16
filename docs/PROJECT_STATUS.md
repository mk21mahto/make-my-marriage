# Project Status

## Purpose

This document tracks major project milestones and the current implementation state of Make My Marriage. Update it whenever a substantial product feature, architectural slice, or milestone is completed.

This is a progress record, not a replacement for the product, system, API, or database design documents.

## Current Status

**Last updated:** 2026-12-16

**Overall phase:** Authentication foundation and initial dashboard experience

**Current state:** The application scaffold, authentication/session foundation, wedding onboarding, editable wedding settings, Admin invitation flow, canonical current-wedding API, and authenticated dashboard homepage are in place. Backend dashboard data integration and the remaining wedding modules are not implemented yet.

## Completed Milestones

### 1. Project scaffold

**Status:** Complete

The initial Next.js App Router foundation has been created with:

- TypeScript and strict type checking.
- Next.js route groups for authentication, dashboard, marketing, and public guest workflows.
- Initial routes for login, registration, dashboard, settings, membership settings, public wedding pages, RSVP, and photo upload.
- REST API route-handler scaffolds for health checks, reminders, and public RSVP handling.
- Modular domain placeholders under `src/modules`.
- Infrastructure placeholders for database, storage, email, and scheduling.
- Shared API response types and global application styling.
- Project configuration for ESLint, Vitest, Playwright, Tailwind CSS, and environment variables.

**Notes:** Most domain services, persistence, authentication, and feature APIs remain to be implemented.

### 2. Authenticated dashboard homepage

**Status:** Complete — initial UI implementation

The `/dashboard` homepage now includes only the dashboard fields supported by the current System Design and API Design:

- Wedding countdown.
- Upcoming events with date, time, and venue.
- Pending tasks with assignee and status.
- Admin-only total expense summary.
- Admin/Manager-aware expense presentation.
- Workspace navigation for the planned dashboard modules.

**Implementation:** `src/app/(dashboard)/dashboard/page.tsx`

**Notes:** The homepage currently uses static sample data. It is ready to be connected to `GET /api/dashboard` once the dashboard service and API route are implemented.

### 3. Authentication and wedding workspace onboarding

**Status:** Complete — initial backend and UI implementation

Implemented the first authenticated vertical slice:

- User registration with Argon2 password hashing.
- Login and logout endpoints.
- Server-managed sessions using HTTP-only cookies.
- HMAC-hashed session tokens stored in MongoDB.
- Current-user endpoint.
- Wedding creation endpoint.
- Current-wedding lookup scoped through membership.
- Automatic `admin` membership for the wedding creator.
- Registration, login, and wedding onboarding forms.
- Cookie-based middleware gating for protected dashboard routes.
- Dashboard-level session and wedding membership checks.
- Legacy `emailId` account lookup compatibility and canonical wedding fields (`weddingDate`, `timezone`, `createdByUserId`).
- Transaction-backed wedding and initial membership creation.
- Root-route session routing and deep-link preservation through login.
- Same-origin validation for login deep links, including backslash and encoded-backslash rejection.

**Routes:** `/login`, `/register`, `/onboarding`, `/dashboard`

**API routes:** `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/weddings`, `/api/weddings/current`

**Notes:** MongoDB configuration is required to exercise the flow. Existing legacy wedding records are read with compatibility fallbacks; new records use the documented schema. Password recovery, invitation acceptance, and full role-management screens remain future milestones.

### 4. Wedding settings and member invitations

**Status:** Complete — initial backend and UI implementation

- Added the overview Edit wedding action and `/settings` edit screen.
- Added `PATCH /api/weddings/current` for Admin and Manager workspace updates.
- Added the Admin-only `/settings/members` invitation screen.
- Added `POST /api/members/invitations` with role validation, hashed expiring tokens, duplicate pending-invitation protection, and manually shareable links.
- Activated Resend delivery with HTML/text invitation emails and safe cleanup when delivery fails.
- Added invitation history tracking with pending, accepted, and revoked statuses, roles, sent dates, and expiry dates.
- Added Admin-only invitation deletion, recorded as `revoked` to preserve the audit history.
- Added public invitation lookup and authenticated acceptance at `/join/:token`; local development invitation URLs now use the active request origin.
- Added signup/login handoff from invitation links, including invited-email matching and token preservation through logout.
- Removed locale-dependent invitation dates that caused hydration mismatches.

**Notes:** Invitation acceptance requires the recipient to log in with the invited email address before accepting. Email delivery remains configured through Resend.

## Verification

The dashboard implementation was verified with:

- TypeScript typecheck: passed.
- Targeted ESLint for the dashboard page: passed.
- Production build: passed.
- Browser rendering check at `/dashboard`: passed.
- Automated tests: authentication schema unit tests pass; broader integration and end-to-end coverage is still pending.
- Authentication hardening tests: safe and unsafe login redirect cases are covered; 6 unit tests pass.
- Latest implementation verification: TypeScript typecheck, targeted ESLint, and 6 unit tests pass.

For the authentication milestone, targeted TypeScript and ESLint checks passed, and the production build passed. The build no longer emits duplicate-index warnings for the new auth schemas.

The repository-wide lint command currently reports existing generated `.next` output because the lint configuration does not exclude that directory.

## Next Major Milestones

These are the next substantial implementation areas, in line with the System Design and API Design priority:

1. Authentication and server-managed sessions.
2. Wedding creation and current-wedding APIs.
3. Dashboard API and replacement of static homepage data.
4. Events and shared task management.
5. Membership management and role authorization.
6. Guest families, event invitations, and public RSVP workflow.
7. Expenses and vendors.
8. Wedding website configuration and public rendering.
9. Gallery albums, QR upload links, direct uploads, and moderation.
10. Notifications, scheduled reminders, and production hardening.

## Update Rules

For every major feature:

- Add a dated milestone under **Completed Milestones** when the work is complete.
- Record the implementation scope and important limitations.
- Record verification results and any known failures.
- Update **Current Status** and **Next Major Milestones** as needed.
- Do not mark a feature complete when only its visual scaffold exists; distinguish UI-only work from backend-integrated functionality.
