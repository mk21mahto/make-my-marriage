# AGENTS.md

## Project overview

Make My Marriage is a free web-based Indian Wedding Management Platform. It provides a shared workspace for couples and authorized family members to manage wedding planning, events, tasks, expenses, guests, vendors, the public wedding website, RSVPs, and wedding photographs.

Authenticated workspace roles are:

- `admin`
- `manager`

Guests do not create accounts. They access RSVP and photo-upload workflows through secure purpose-specific links.

## Source of truth

Before implementing a feature, read the relevant documents in `docs/`:

- `docs/PRD.md`
- `docs/SYSTEM_DESIGN.md`
- `docs/API_DESIGN.md`
- `docs/DATABASE_DESIGN.md`

When documents conflict, follow this priority for technical decisions:

1. System Design Document.
2. API Design Document.
3. Database Design Document.
4. PRD, except where it conflicts with the documents above.

Do not silently resolve a material product or architecture contradiction. Record it and ask for clarification when it changes behavior or data design.

## Project status tracking

Maintain `docs/PROJECT_STATUS.md` as the durable progress log for the project.

- Update it whenever a major product feature, architectural slice, or milestone is completed.
- Record what was implemented, the relevant files or routes, important limitations, and verification results.
- Distinguish clearly between a visual/UI scaffold and a backend-integrated feature.
- Keep the current phase and next major milestones up to date.
- Do not replace the source-of-truth design documents with status notes.

## Approved architecture

- Next.js App Router with TypeScript.
- Node.js runtime.
- Next.js Route Handlers for REST APIs.
- Modular monolith architecture.
- MongoDB Atlas with Mongoose.
- Server-managed sessions stored as hashed tokens in MongoDB.
- Cloudflare R2 for photograph storage.
- Resend and scheduled reminders are future functionality unless explicitly activated.
- Vercel-compatible scheduled functions; do not introduce a persistent worker.
- `Asia/Kolkata` is the default application timezone.
- Store timestamps in UTC and display them in the configured wedding timezone.
- Store monetary amounts as integer paise.

## Repository structure

### `src/app`

Owns Next.js pages, layouts, route groups, loading/error states, and thin API Route Handlers.

Route Handlers may:

1. Parse the request.
2. Authenticate the request.
3. Check authorization.
4. Validate input.
5. Call a module service.
6. Format the response.

Route Handlers must not contain domain business rules or direct Mongoose queries.

### `src/modules`

Owns business domains. A module may contain:

- Mongoose models.
- Repositories for reusable domain queries.
- Business services.
- Zod validation schemas.
- Domain types and constants.

Services enforce business rules, wedding ownership, cross-document consistency, role restrictions, and transaction/retry behavior.

### `src/components`

Owns reusable presentation components. Components must not directly access Mongoose, Cloudflare R2, Resend, or repositories.

### `src/infrastructure`

Owns external systems and technical integrations:

- MongoDB/Mongoose connection management.
- Cloudflare R2 clients and storage helpers.
- Resend client setup.
- Vercel scheduled-function helpers.

Infrastructure code must not contain wedding-specific business rules.

### `src/lib`

Owns cross-cutting utilities such as authentication helpers, security/token hashing, API responses, environment validation, dates, currency, logging, and shared validation utilities.

Do not place module-specific workflows in `lib`.

### `src/types`

Owns types genuinely shared across multiple domains. Domain-specific types should remain inside their owning module.

## Security rules

- Never commit secrets, credentials, cookies, raw session tokens, RSVP tokens, upload tokens, or password values.
- Store only password hashes and token hashes in MongoDB.
- Never echo raw guest tokens in HTML, API errors, logs, or analytics.
- Treat guest RSVP and upload tokens as credentials.
- Scope every wedding-owned query by `weddingId`.
- Never trust a client-provided `weddingId` without checking session membership.
- Enforce authorization in services even if middleware also performs route gating.
- Protect scheduled endpoints with `CRON_SECRET`.
- Keep server-only environment variables out of client components and `NEXT_PUBLIC_*` variables.
- Pending and rejected photographs must never be publicly accessible.

## Data and API conventions

- API JSON properties use `camelCase`.
- API responses use `{ success: true, data }` for success.
- API errors use `{ success: false, error: { code, message } }`.
- Use ISO 8601 timestamps at API boundaries.
- Use `startsAt` and `endsAt` for event timestamps.
- Convert MongoDB `_id` values to `id` in API responses.
- Use plural resource names in API paths.
- Validate request input with Zod, schema constraints with Mongoose, and cross-document rules in services.
- Do not expose internal stack traces, database errors, or secrets to clients.

## Naming conventions

- Files and directories: kebab-case.
- Variables and functions: camelCase.
- Types, interfaces, and classes: PascalCase.
- Constants: `UPPER_SNAKE_CASE`.
- Database reference fields: `{entity}Id`.
- Boolean fields: descriptive `is...` or `has...` names.
- Status values: lowercase snake case, such as `pending_review`.

## TypeScript conventions

- Keep TypeScript strict mode enabled.
- Avoid `any`.
- Type public service and API boundaries explicitly.
- Keep database document types separate from API response types.
- Prefer discriminated unions for stateful workflows.
- Do not expose Mongoose documents directly to clients.

## Environment variables

Use `.env.example` as the documented variable list. Keep secrets in local environment files or deployment configuration only.

Important server-side variables include:

- `MONGODB_URI`
- `AUTH_SECRET`
- `APP_URL`
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET`
- `R2_PUBLIC_BASE_URL`
- `RESEND_API_KEY`
- `CRON_SECRET`

Required variables should be validated when the associated feature is used. Do not require third-party credentials merely to render the basic application shell.

## Testing and verification

Run these checks before completing implementation work:

```bash
npm run typecheck
npm run lint
npm run build
npm test
```

Use Vitest for unit and integration tests and Playwright for end-to-end tests. Add tests for authorization, tenant isolation, token security, cross-document consistency, and public guest workflows.

Do not claim a check passed unless it completed successfully. If no tests exist yet, report that explicitly.

## Git conventions

Use focused branches and commits:

- `feature/...` for product work.
- `fix/...` for bug fixes.
- `chore/...` for tooling and maintenance.

Use Conventional Commits, for example:

```text
feat(auth): add server-managed login sessions
fix(rsvp): prevent cross-wedding invitation access
chore(tooling): configure Vitest
```

Do not reset, discard, or overwrite user changes. Inspect `git status` before making changes and preserve unrelated work.

## Scope discipline

Implement only the requested feature and its necessary supporting code. Avoid introducing new frameworks, services, architectural layers, or background workers unless the design documents or the user explicitly require them.

When a requested change conflicts with the System Design or API Design document, stop and surface the conflict before changing the architecture.
