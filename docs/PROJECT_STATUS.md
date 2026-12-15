# Project Status

## Purpose

This document tracks major project milestones and the current implementation state of Make My Marriage. Update it whenever a substantial product feature, architectural slice, or milestone is completed.

This is a progress record, not a replacement for the product, system, API, or database design documents.

## Current Status

**Last updated:** 2026-12-15

**Overall phase:** Foundation and initial dashboard experience

**Current state:** The application scaffold is in place and the authenticated dashboard homepage has been built as a design-aligned static experience. Backend dashboard integration is not implemented yet.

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

## Verification

The dashboard implementation was verified with:

- TypeScript typecheck: passed.
- Targeted ESLint for the dashboard page: passed.
- Production build: passed.
- Browser rendering check at `/dashboard`: passed.
- Automated tests: no test files exist yet.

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
